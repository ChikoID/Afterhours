import type { PoolConnection, RowDataPacket } from "mysql2/promise";

import {
  calculateRoomProduction,
  settleRoomProduction,
  type RoomProductionResult,
  type RoomResourceVector,
} from "@afterhours/matrix";

import { pool } from "../config/database.js";

import {
  mapRoomDecoration,
  type RoomDecorationRow,
} from "./personal-room.repository.js";

import {
  PersonalRoomError,
  subtractRoomDecorationPrice,
} from "../services/personal-room.service.js";

import type {
  PersonalRoom,
  RoomIdleStatus,
  RoomInventoryItem,
  RoomPlacement,
  UnlockRoomDecorationInput,
  UpsertRoomPlacementInput,
} from "../types/personal-room.js";

interface RoomRow extends RowDataPacket {
  user_id: number;
  stardust: number;
  moonlight: number;
  warmth: number;
  revision: number;
  last_settled_ms: number | string;
}

interface InventoryRow extends RoomDecorationRow {
  is_active: boolean | number;
}

interface PlacementRow extends RowDataPacket {
  decoration_id: number;
  grid_x: number;
  grid_y: number;
  rotation_degrees: number;
  scale_percent: number;
}

interface ClockRow extends RowDataPacket {
  now_ms: number | string;
}

/**
 * Executes an operation within one database transaction.
 */
async function withRoomTransaction<T>(
  operation: (connection: PoolConnection) => Promise<T>,
): Promise<T> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const result = await operation(connection);

    await connection.commit();

    return result;
  } catch (error) {
    await connection.rollback();

    throw error;
  } finally {
    connection.release();
  }
}

/**
 * Locks the room row so concurrent requests cannot
 * update the same balance or revision simultaneously.
 */
async function findLockedRoom(
  connection: PoolConnection,
  userId: number,
): Promise<RoomRow | null> {
  const [rows] = await connection.execute<RoomRow[]>(
    `
      SELECT
        user_id,
        stardust,
        moonlight,
        warmth,
        revision,

        TIMESTAMPDIFF(
          MICROSECOND,
          '1970-01-01 00:00:00',
          last_settled_at
        ) DIV 1000 AS last_settled_ms

      FROM personal_rooms

      WHERE user_id = ?

      FOR UPDATE
    `,
    [userId],
  );

  return rows[0] ?? null;
}

async function requireLockedRoom(
  connection: PoolConnection,
  userId: number,
): Promise<RoomRow> {
  const room = await findLockedRoom(connection, userId);

  if (!room) {
    throw new PersonalRoomError(
      404,
      "ROOM_NOT_INITIALIZED",
      "Initialize your personal room first.",
    );
  }

  return room;
}

function assertRoomRevision(room: RoomRow, expectedRevision: number): void {
  if (room.revision !== expectedRevision) {
    throw new PersonalRoomError(
      409,
      "ROOM_REVISION_CONFLICT",
      "Your room has changed. Refresh before continuing.",
    );
  }
}

function getRoomBalance(room: RoomRow): RoomResourceVector {
  return [room.stardust, room.moonlight, room.warmth];
}

async function getServerTimeMs(connection: PoolConnection): Promise<number> {
  const [rows] = await connection.query<ClockRow[]>(
    `
      SELECT TIMESTAMPDIFF(
        MICROSECOND,
        '1970-01-01 00:00:00',
        UTC_TIMESTAMP(3)
      ) DIV 1000 AS now_ms
    `,
  );

  const value = Number(rows[0]?.now_ms);

  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error("Invalid database time.");
  }

  return value;
}

function toMySqlUtcDate(milliseconds: number): string {
  return new Date(milliseconds).toISOString().slice(0, 23).replace("T", " ");
}

async function findRoomInventory(
  connection: PoolConnection,
  userId: number,
): Promise<RoomInventoryItem[]> {
  const [rows] = await connection.execute<InventoryRow[]>(
    `
        SELECT d.*

        FROM room_inventory i

        INNER JOIN room_decorations d
          ON d.id = i.decoration_id

        WHERE i.user_id = ?

        ORDER BY d.sort_order ASC, d.id ASC
      `,
    [userId],
  );

  return rows.map((row) => ({
    decoration: mapRoomDecoration(row),

    isActive: Boolean(row.is_active),
  }));
}

async function findRoomPlacements(
  connection: PoolConnection,
  userId: number,
): Promise<RoomPlacement[]> {
  const [rows] = await connection.execute<PlacementRow[]>(
    `
        SELECT
          decoration_id,
          grid_x,
          grid_y,
          rotation_degrees,
          scale_percent

        FROM room_placements

        WHERE user_id = ?

        ORDER BY grid_y ASC, grid_x ASC, decoration_id ASC
      `,
    [userId],
  );

  return rows.map((row) => ({
    decorationId: row.decoration_id,

    gridX: row.grid_x,

    gridY: row.grid_y,

    rotationDegrees: row.rotation_degrees,

    scalePercent: row.scale_percent,
  }));
}

/**
 * Calculates rates from owned and installed decorations.
 *
 * Inactive catalog items remain owned but do not produce.
 */
function getRoomProduction(
  inventory: RoomInventoryItem[],
  placements: RoomPlacement[],
): RoomProductionResult {
  const availableDecorations = inventory
    .filter((item) => item.isActive)
    .map((item) => item.decoration);

  const availableIds = new Set(
    availableDecorations.map((decoration) => decoration.id),
  );

  const activeDecorationIds = placements
    .map((placement) => placement.decorationId)
    .filter((id) => availableIds.has(id));

  return calculateRoomProduction(
    availableDecorations,
    activeDecorationIds,
  );
}

async function readRoomSnapshot(
  connection: PoolConnection,
  userId: number,
): Promise<PersonalRoom> {
  const room = await requireLockedRoom(connection, userId);

  const inventory = await findRoomInventory(connection, userId);

  const placements = await findRoomPlacements(connection, userId);

  return {
    balance: getRoomBalance(room),

    revision: room.revision,

    lastSettledAt: new Date(Number(room.last_settled_ms)).toISOString(),

    inventory,

    placements,

    productionPerMinute: getRoomProduction(inventory, placements)
      .productionPerMinute,
  };
}

/**
 * Settles production using the configuration
 * that existed before the mutation.
 */
async function prepareRoomSettlement(
  connection: PoolConnection,
  room: RoomRow,
) {
  const inventory = await findRoomInventory(connection, room.user_id);

  const placements = await findRoomPlacements(connection, room.user_id);

  const production = getRoomProduction(inventory, placements);

  const lastSettledAtMs = Number(room.last_settled_ms);

  const databaseNowMs = await getServerTimeMs(connection);

  const nowMs = Math.max(databaseNowMs, lastSettledAtMs);

  const settlement = settleRoomProduction({
    balance: getRoomBalance(room),
    productionPerMinute: production.productionPerMinute,
    lastSettledAtMs,
    nowMs,
  });

  return {
    nowMs,
    production,
    settlement,
  };
}

/**
 * Persists balance, clock and revision atomically.
 */
async function saveRoomState(
  connection: PoolConnection,
  userId: number,
  balance: RoomResourceVector,
  settledAtMs: number,
): Promise<void> {
  await connection.execute(
    `
      UPDATE personal_rooms

      SET
        stardust = ?,
        moonlight = ?,
        warmth = ?,
        last_settled_at = ?,
        revision = revision + 1

      WHERE user_id = ?
    `,
    [balance[0], balance[1], balance[2], toMySqlUtcDate(settledAtMs), userId],
  );
}

/**
 * Creates one room per user.
 *
 * Repeated requests return the existing room
 * without resetting its balance or layout.
 */
export async function initializePersonalRoom(
  userId: number,
): Promise<PersonalRoom> {
  return withRoomTransaction(async (connection) => {
    // Lock the parent user while initializing a room.
    const [users] = await connection.execute<RowDataPacket[]>(
      `
          SELECT id
          FROM users
          WHERE id = ?
          FOR UPDATE
        `,
      [userId],
    );

    if (users.length === 0) {
      throw new PersonalRoomError(
        401,
        "ROOM_USER_UNAVAILABLE",
        "The user account is unavailable.",
      );
    }

    const existingRoom = await findLockedRoom(connection, userId);

    if (existingRoom) {
      return readRoomSnapshot(connection, userId);
    }

    await connection.execute(
      `
        INSERT INTO personal_rooms (
          user_id,
          last_settled_at
        )
        VALUES (?, UTC_TIMESTAMP(3))
      `,
      [userId],
    );

    // Grant all active starter decorations.
    await connection.execute(
      `
        INSERT INTO room_inventory (
          user_id,
          decoration_id
        )

        SELECT
          ?,
          id

        FROM room_decorations

        WHERE is_starter = TRUE
          AND is_active = TRUE
      `,
      [userId],
    );

    // Install the two original starter decorations.
    await connection.execute(
      `
        INSERT INTO room_placements (
          user_id,
          decoration_id,
          grid_x,
          grid_y
        )

        SELECT
          i.user_id,
          i.decoration_id,

          CASE d.slug
            WHEN 'moon-lamp' THEN 1
            WHEN 'sage-plant' THEN 6
          END,

          4

        FROM room_inventory i

        INNER JOIN room_decorations d
          ON d.id = i.decoration_id

        WHERE i.user_id = ?

          AND d.slug IN (
            'moon-lamp',
            'sage-plant'
          )
      `,
      [userId],
    );

    return readRoomSnapshot(connection, userId);
  });
}

/**
 * Reads the current room without changing the balance.
 */
export async function getPersonalRoom(userId: number): Promise<PersonalRoom> {
  return withRoomTransaction((connection) =>
    readRoomSnapshot(connection, userId),
  );
}

/**
 * Unlocks a decoration using trusted catalog prices.
 */
export async function unlockRoomDecoration(
  userId: number,
  input: UnlockRoomDecorationInput,
): Promise<PersonalRoom> {
  return withRoomTransaction(async (connection) => {
    const room = await requireLockedRoom(connection, userId);

    assertRoomRevision(room, input.expectedRevision);

    const [ownedRows] = await connection.execute<RowDataPacket[]>(
      `
          SELECT decoration_id

          FROM room_inventory

          WHERE user_id = ?
            AND decoration_id = ?
        `,
      [userId, input.decorationId],
    );

    if (ownedRows.length > 0) {
      throw new PersonalRoomError(
        409,
        "ROOM_DECORATION_ALREADY_OWNED",
        "You already own this decoration.",
      );
    }

    const [decorationRows] = await connection.execute<RoomDecorationRow[]>(
      `
          SELECT *

          FROM room_decorations

          WHERE id = ?
            AND is_active = TRUE
        `,
      [input.decorationId],
    );

    const row = decorationRows[0];

    if (!row) {
      throw new PersonalRoomError(
        404,
        "ROOM_DECORATION_UNAVAILABLE",
        "This decoration is unavailable.",
      );
    }

    const decoration = mapRoomDecoration(row);

    const { settlement } = await prepareRoomSettlement(connection, room);

    // Throws and rolls back when resources are insufficient.
    const nextBalance = subtractRoomDecorationPrice(
      settlement.nextBalance,
      decoration.price,
    );

    await connection.execute(
      `
        INSERT INTO room_inventory (
          user_id,
          decoration_id
        )
        VALUES (?, ?)
      `,
      [userId, decoration.id],
    );

    await saveRoomState(
      connection,
      userId,
      nextBalance,
      settlement.nextSettledAtMs,
    );

    return readRoomSnapshot(connection, userId);
  });
}

/**
 * Installs or moves one owned decoration.
 */
export async function upsertRoomPlacement(
  userId: number,
  decorationId: number,
  input: UpsertRoomPlacementInput,
): Promise<PersonalRoom> {
  return withRoomTransaction(async (connection) => {
    const room = await requireLockedRoom(connection, userId);

    assertRoomRevision(room, input.expectedRevision);

    const inventory = await findRoomInventory(connection, userId);

    const owned = inventory.find((item) => item.decoration.id === decorationId);

    if (!owned || !owned.isActive) {
      throw new PersonalRoomError(
        404,
        "ROOM_DECORATION_NOT_OWNED",
        "You do not own an available decoration with this ID.",
      );
    }

    const placements = await findRoomPlacements(connection, userId);

    const currentPlacement = placements.find(
      (item) => item.decorationId === decorationId,
    );

    const occupied = placements.some(
      (item) =>
        item.decorationId !== decorationId &&
        item.gridX === input.gridX &&
        item.gridY === input.gridY,
    );

    if (occupied) {
      throw new PersonalRoomError(
        409,
        "ROOM_POSITION_OCCUPIED",
        "Another decoration occupies this position.",
      );
    }

    const unchanged =
      currentPlacement &&
      currentPlacement.gridX === input.gridX &&
      currentPlacement.gridY === input.gridY &&
      currentPlacement.rotationDegrees === input.rotationDegrees &&
      currentPlacement.scalePercent === input.scalePercent;

    if (unchanged) {
      return readRoomSnapshot(connection, userId);
    }

    let nextBalance = getRoomBalance(room);

    let settledAtMs = Number(room.last_settled_ms);

    // Adding a decoration changes the active production vector.
    if (!currentPlacement) {
      const { settlement, nowMs } = await prepareRoomSettlement(
        connection,
        room,
      );

      nextBalance = settlement.nextBalance;

      // Start the new production configuration now.
      settledAtMs = nowMs;
    }

    // Use separate UPDATE and INSERT statements.
    // A second unique key exists on the grid position.
    if (currentPlacement) {
      await connection.execute(
        `
          UPDATE room_placements

          SET
            grid_x = ?,
            grid_y = ?,
            rotation_degrees = ?,
            scale_percent = ?

          WHERE user_id = ?
            AND decoration_id = ?
        `,
        [
          input.gridX,
          input.gridY,
          input.rotationDegrees,
          input.scalePercent,
          userId,
          decorationId,
        ],
      );
    } else {
      await connection.execute(
        `
          INSERT INTO room_placements (
            user_id,
            decoration_id,
            grid_x,
            grid_y,
            rotation_degrees,
            scale_percent
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
        [
          userId,
          decorationId,
          input.gridX,
          input.gridY,
          input.rotationDegrees,
          input.scalePercent,
        ],
      );
    }

    await saveRoomState(connection, userId, nextBalance, settledAtMs);

    return readRoomSnapshot(connection, userId);
  });
}

/**
 * Returns an installed decoration to the inventory.
 */
export async function removeRoomPlacement(
  userId: number,
  decorationId: number,
  expectedRevision: number,
): Promise<PersonalRoom> {
  return withRoomTransaction(async (connection) => {
    const room = await requireLockedRoom(connection, userId);

    assertRoomRevision(room, expectedRevision);

    const placements = await findRoomPlacements(connection, userId);

    const currentPlacement = placements.find(
      (item) => item.decorationId === decorationId,
    );

    if (!currentPlacement) {
      throw new PersonalRoomError(
        404,
        "ROOM_PLACEMENT_NOT_FOUND",
        "This decoration is not installed in your room.",
      );
    }

    const { settlement, nowMs } = await prepareRoomSettlement(connection, room);

    await connection.execute(
      `
        DELETE FROM room_placements

        WHERE user_id = ?
          AND decoration_id = ?
      `,
      [userId, decorationId],
    );

    await saveRoomState(connection, userId, settlement.nextBalance, nowMs);

    return readRoomSnapshot(connection, userId);
  });
}

/**
 * Returns accumulated production without modifying the room.
 */
export async function getRoomIdleStatus(
  userId: number,
): Promise<RoomIdleStatus> {
  return withRoomTransaction(async (connection) => {
    const room = await requireLockedRoom(connection, userId);

    const { production, settlement } =
      await prepareRoomSettlement(connection, room);

    return {
      revision: room.revision,
      production,
      settlement,
    };
  });
}

/**
 * Collects accumulated resources atomically.
 */
export async function collectRoomResources(
  userId: number,
  expectedRevision: number,
): Promise<PersonalRoom> {
  return withRoomTransaction(async (connection) => {
    const room = await requireLockedRoom(connection, userId);

    assertRoomRevision(room, expectedRevision);

    const { settlement } = await prepareRoomSettlement(
      connection,
      room,
    );

    const lastSettledAtMs = Number(room.last_settled_ms);

    // No completed production interval to settle.
    if (settlement.nextSettledAtMs === lastSettledAtMs) {
      return readRoomSnapshot(connection, userId);
    }

    await saveRoomState(
      connection,
      userId,
      settlement.nextBalance,
      settlement.nextSettledAtMs,
    );

    return readRoomSnapshot(connection, userId);
  });
}
