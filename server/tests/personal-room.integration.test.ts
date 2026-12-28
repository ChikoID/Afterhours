import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import type { Express } from "express";

import request from "supertest";
import {
  io as createSocket,
  type Socket,
} from "socket.io-client";

import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";

import type {
  PersonalRoom,
  RoomDecoration,
} from "../src/types/personal-room.js";

const ENABLED = process.env.RUN_PHASE07_INTEGRATION === "1";

const TEST_DATABASE = "afterhours_test";

const API = "/api/personal-room";

interface TestUser {
  id: number;
  cookie: string;
}

describe.skipIf(!ENABLED)("Personal Room — Integration Testing", () => {
  let pool: Pool | undefined;
  let app: Express;
  let origin: string;

  let databaseVerified = false;

  const createdUserIds: number[] = [];

  async function createUser(): Promise<TestUser> {
    const { SESSION_COOKIE_NAME, hashSessionToken } =
      await import("../src/utils/session.js");

    const username = "room_test_" + randomBytes(8).toString("hex");

    const [result] = await pool!.execute<ResultSetHeader>(
      `
            INSERT INTO users (
              username,
              password
            )
            VALUES (?, ?)
          `,
      [username, "test-only"],
    );

    const id = result.insertId;

    createdUserIds.push(id);

    const token = randomBytes(32).toString("hex");

    await pool!.execute(
      `
          INSERT INTO sessions (
            token_hash,
            user_id,
            expires_at
          )
          VALUES (
            ?,
            ?,
            DATE_ADD(
              UTC_TIMESTAMP(),
              INTERVAL 1 HOUR
            )
          )
        `,
      [hashSessionToken(token), id],
    );

    return {
      id,
      cookie: SESSION_COOKIE_NAME + "=" + token,
    };
  }

  function api(
    method: "get" | "post" | "put" | "delete",
    path: string,
    user: TestUser,
    body?: object,
  ) {
    const req = request(app)
      [method](API + path)
      .set("Origin", origin)
      .set("Cookie", user.cookie);

    if (body) {
      req.send(body);
    }

    return req;
  }

  beforeAll(async () => {
    if (process.env.DB_NAME !== TEST_DATABASE) {
      throw new Error("Integration testing requires afterhours_test.");
    }

    const database = await import("../src/config/database.js");

    pool = database.pool;

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT DATABASE() AS name",
    );

    if (rows[0]?.name !== TEST_DATABASE) {
      throw new Error("Unsafe database connection detected.");
    }

    databaseVerified = true;

    app = (await import("../src/app.js")).default;

    const { env } = await import("../src/config/env.js");

    origin = env.CLIENT_ORIGIN;
  }, 15_000);

  afterAll(async () => {
    try {
      if (pool && databaseVerified) {
        for (const id of createdUserIds) {
          await pool.execute("DELETE FROM users WHERE id = ?", [id]);
        }
      }
    } finally {
      await pool?.end();
    }
  }, 15_000);

  it("initializes rooms, validates ownership and prevents concurrent spending", async () => {
    const owner = await createUser();

    const outsider = await createUser();

    await request(app)
      .get(API + "/me")
      .expect(401);

    await api("get", "/me", owner).expect(404);

    // Two concurrent initialization requests.
    const [initial1, initial2] = await Promise.all([
      api("post", "/initialize", owner, {}).expect(200),

      api("post", "/initialize", owner, {}).expect(200),
    ]);

    let room = initial1.body.data as PersonalRoom;

    expect(initial2.body.data).toEqual(room);

    expect(room.balance).toEqual([50, 20, 10]);

    expect(room.inventory).toHaveLength(2);

    expect(room.placements).toHaveLength(2);

    expect(room.productionPerMinute).toEqual([3, 1, 2]);

    const catalog = await api("get", "/catalog", owner).expect(200);

    const decorations = catalog.body.data as RoomDecoration[];

    const lamp = decorations.find((item) => item.slug === "moon-lamp")!;

    const plant = decorations.find((item) => item.slug === "sage-plant")!;

    const bookshelf = decorations.find((item) => item.slug === "bookshelf")!;

    expect(lamp).toBeDefined();
    expect(plant).toBeDefined();
    expect(bookshelf).toBeDefined();

    // Another user has a separate room.
    await api("post", "/initialize", outsider, {}).expect(200);

    const placementPath = "/placements/" + lamp.id;

    // Cannot install an unowned decoration.
    await api("put", "/placements/" + bookshelf.id, outsider, {
      gridX: 3,
      gridY: 3,
      rotationDegrees: 0,
      scalePercent: 100,
      expectedRevision: 0,
    }).expect(404);

    // Invalid grid coordinate.
    await api("put", placementPath, owner, {
      gridX: 8,
      gridY: 0,
      rotationDegrees: 0,
      scalePercent: 100,
      expectedRevision: room.revision,
    }).expect(400);

    const moveInput = {
      gridX: 3,
      gridY: 4,
      rotationDegrees: 30,
      scalePercent: 120,
      expectedRevision: room.revision,
    };

    const moved = await api("put", placementPath, owner, moveInput).expect(200);

    room = moved.body.data as PersonalRoom;

    expect(room.revision).toBe(1);

    expect(
      room.placements.find((item) => item.decorationId === lamp.id),
    ).toMatchObject({
      gridX: 3,
      gridY: 4,
      rotationDegrees: 30,
      scalePercent: 120,
    });

    expect(room.productionPerMinute).toEqual([3, 1, 2]);

    // Stale revision.
    await api("put", placementPath, owner, moveInput).expect(409);

    const plantPlacement = room.placements.find(
      (item) => item.decorationId === plant.id,
    )!;

    // Occupied grid position.
    await api("put", placementPath, owner, {
      ...moveInput,
      gridX: plantPlacement.gridX,
      gridY: plantPlacement.gridY,
      expectedRevision: room.revision,
    }).expect(409);

    // Prepare two minutes of elapsed time.
    // This update affects only the test user.
    await pool!.execute(
      `
            UPDATE personal_rooms

            SET last_settled_at =
              DATE_SUB(
                UTC_TIMESTAMP(3),
                INTERVAL 2 MINUTE
              )

            WHERE user_id = ?
          `,
      [owner.id],
    );

    const removed = await api(
      "delete",
      placementPath + "?expectedRevision=" + room.revision,
      owner,
    ).expect(200);

    room = removed.body.data as PersonalRoom;

    expect(room.inventory).toHaveLength(2);

    expect(room.placements).toHaveLength(1);

    // Old production is credited before removal.
    expect(room.balance).toEqual([56, 22, 14]);

    expect(room.productionPerMinute).toEqual([1, 0, 2]);

    await api("post", "/decorations/unlock", owner, {
      decorationId: bookshelf.id,
      expectedRevision: room.revision,
    }).expect(409);

    // Grant test resources only to the test fixture.
    await pool!.execute(
      `
            UPDATE personal_rooms

            SET
              stardust = 1000,
              moonlight = 1000,
              warmth = 1000,
              last_settled_at = UTC_TIMESTAMP(3)

            WHERE user_id = ?
          `,
      [owner.id],
    );

    const unlockInput = {
      decorationId: bookshelf.id,
      expectedRevision: room.revision,
    };

    const results = await Promise.all([
      api("post", "/decorations/unlock", owner, unlockInput),

      api("post", "/decorations/unlock", owner, unlockInput),
    ]);

    expect(
      results.map((result) => result.status).sort((a, b) => a - b),
    ).toEqual([201, 409]);

    const refreshed = await api("get", "/me", owner).expect(200);

    room = refreshed.body.data as PersonalRoom;

    expect(room.inventory).toHaveLength(3);

    expect(room.balance).toEqual([
      1000 - bookshelf.price[0],
      1000 - bookshelf.price[1],
      1000 - bookshelf.price[2],
    ]);

    // The new item is owned but not producing yet.
    expect(room.productionPerMinute).toEqual([1, 0, 2]);

    const installed = await api("put", "/placements/" + bookshelf.id, owner, {
      gridX: 4,
      gridY: 2,
      rotationDegrees: 30,
      scalePercent: 120,
      expectedRevision: room.revision,
    }).expect(200);

    room = installed.body.data as PersonalRoom;

    expect(room.productionPerMinute).toEqual([4, 1, 2]);

    const otherRoom = await api("get", "/me", outsider).expect(200);

    expect(otherRoom.body.data.inventory).toHaveLength(2);

    expect(otherRoom.body.data.revision).toBe(0);

    expect(otherRoom.body.data.balance).toEqual([50, 20, 10]);
  }, 30_000);

  it("collects idle resources without double collection", async () => {
    const owner = await createUser();

    const initialized = await api(
      "post",
      "/initialize",
      owner,
      {},
    ).expect(200);

    const room = initialized.body.data as PersonalRoom;

    // Simulate two minutes of production for the test user.
    await pool!.execute(
      `
        UPDATE personal_rooms
        SET last_settled_at = DATE_SUB(
          UTC_TIMESTAMP(3),
          INTERVAL 2 MINUTE
        )
        WHERE user_id = ?
      `,
      [owner.id],
    );

    const pending = await api(
      "get",
      "/production/pending",
      owner,
    ).expect(200);

    expect(pending.body.data.production).toMatchObject({
      productionMatrix: [
        [2, 1],
        [1, 0],
        [0, 2],
      ],

      activeVector: [1, 1],

      productionPerMinute: [3, 1, 2],
    });

    expect(
      pending.body.data.settlement.produced,
    ).toEqual([6, 2, 4]);

    expect(pending.body.data.settlement.credited).toEqual([
      6, 2, 4,
    ]);

    // Preview must not modify the stored balance.
    const beforeCollection = await api(
      "get",
      "/me",
      owner,
    ).expect(200);

    expect(beforeCollection.body.data.balance).toEqual(
      room.balance,
    );

    const input = {
      expectedRevision: room.revision,
    };

    // Concurrent requests cannot collect the same production twice.
    const results = await Promise.all([
      api("post", "/production/collect", owner, input),
      api("post", "/production/collect", owner, input),
    ]);

    expect(
      results.map((result) => result.status).sort((a, b) => a - b),
    ).toEqual([200, 409]);

    const refreshed = await api(
      "get",
      "/me",
      owner,
    ).expect(200);

    expect(refreshed.body.data.balance).toEqual([
      room.balance[0] + 6,
      room.balance[1] + 2,
      room.balance[2] + 4,
    ]);

    expect(refreshed.body.data.revision).toBe(
      room.revision + 1,
    );

    await api("post", "/production/collect", owner, {
      expectedRevision: -1,
    }).expect(400);
  }, 15_000);

  it("previews production without modifying personal room", async () => {
    const owner = await createUser();

    const initialized = await api(
      "post",
      "/initialize",
      owner,
      {},
    ).expect(200);

    const before = initialized.body.data as PersonalRoom;

    const catalog = await api(
      "get",
      "/catalog",
      owner,
    ).expect(200);

    const decorations = catalog.body.data as RoomDecoration[];

    const activeIds = decorations
      .filter((item) => item.isStarter)
      .map((item) => item.id);

    const preview = await api(
      "post",
      "/production/preview",
      owner,
      {
        decorationIds: activeIds,
        elapsedMinutes: 600,
      },
    ).expect(200);

    expect(preview.body.data.production.productionPerMinute)
      .toEqual([3, 1, 2]);

    expect(preview.body.data.idle).toMatchObject({
      elapsedMinutes: 600,
      effectiveMinutes: 480,
      limitedByIdleCap: true,
      produced: [1440, 480, 960],
    });

    const refreshed = await api(
      "get",
      "/me",
      owner,
    ).expect(200);

    const after = refreshed.body.data as PersonalRoom;

    expect(after.balance).toEqual(before.balance);
    expect(after.revision).toBe(before.revision);
    expect(after.placements).toEqual(before.placements);
    expect(after.inventory).toEqual(before.inventory);
  }, 15_000);

  it("rejects unauthenticated production preview", async () => {
    await request(app)
      .post(API + "/production/preview")
      .set("Origin", origin)
      .send({
        decorationIds: [],
        elapsedMinutes: 60,
      })
      .expect(401);
  });

  it("synchronizes room changes only to the authenticated owner", async () => {
    const owner = await createUser();
    const outsider = await createUser();

    const initialized = await api(
      "post",
      "/initialize",
      owner,
      {},
    ).expect(200);

    const room = initialized.body.data as PersonalRoom;

    await api(
      "post",
      "/initialize",
      outsider,
      {},
    ).expect(200);

    const { initializeSocket } =
      await import("../src/sockets/index.js");

    const { setupPersonalRoomSocket } =
      await import("../src/sockets/personal-room.socket.js");

    const httpServer = createServer(app);
    const io = initializeSocket(httpServer);

    const sockets: Socket[] = [];

    app.set("io", io);
    setupPersonalRoomSocket(io);

    try {
      await new Promise<void>((resolve, reject) => {
        httpServer.once("error", reject);
        httpServer.listen(0, "127.0.0.1", () => {
          httpServer.off("error", reject);
          resolve();
        });
      });

      const address = httpServer.address() as AddressInfo;
      const url =
        "http://127.0.0.1:" +
        address.port +
        "/personal-room";

      function makeSocket(
        user?: TestUser,
        requestOrigin = origin,
      ) {
        const socket = createSocket(url, {
          autoConnect: false,
          forceNew: true,
          reconnection: false,
          transports: ["websocket"],
          extraHeaders: {
            Origin: requestOrigin,
            ...(user ? { Cookie: user.cookie } : {}),
          },
        });

        sockets.push(socket);
        return socket;
      }

      const firstTab = makeSocket(owner);
      const secondTab = makeSocket(owner);
      const outsiderTab = makeSocket(outsider);
      const anonymous = makeSocket();
      const rejectedOrigin = makeSocket(
        owner,
        "https://untrusted.example",
      );

      const firstReady = vi.fn();
      const secondReady = vi.fn();
      const outsiderReady = vi.fn();
      const anonymousError = vi.fn();
      const originError = vi.fn();
      const firstChanged = vi.fn();
      const secondChanged = vi.fn();
      const outsiderChanged = vi.fn();

      firstTab.on("room:ready", firstReady);
      secondTab.on("room:ready", secondReady);
      outsiderTab.on("room:ready", outsiderReady);
      anonymous.on("connect_error", anonymousError);
      rejectedOrigin.on("connect_error", originError);
      firstTab.on("room:changed", firstChanged);
      secondTab.on("room:changed", secondChanged);
      outsiderTab.on("room:changed", outsiderChanged);

      for (const socket of sockets) socket.connect();

      await vi.waitFor(() => {
        expect(firstReady).toHaveBeenCalledTimes(1);
        expect(secondReady).toHaveBeenCalledTimes(1);
        expect(outsiderReady).toHaveBeenCalledTimes(1);
        expect(anonymousError).toHaveBeenCalled();
        expect(originError).toHaveBeenCalled();
      });

      const placement = room.placements[0]!;
      const input = {
        gridX: placement.gridX,
        gridY: placement.gridY,
        rotationDegrees: 45,
        scalePercent: 120,
        expectedRevision: room.revision,
      };
      const path = "/placements/" + placement.decorationId;

      const updated = await api(
        "put",
        path,
        owner,
        input,
      ).expect(200);

      const nextRoom = updated.body.data as PersonalRoom;
      expect(nextRoom.revision).toBe(room.revision + 1);

      await vi.waitFor(() => {
        expect(firstChanged).toHaveBeenCalledWith({
          revision: nextRoom.revision,
        });
        expect(secondChanged).toHaveBeenCalledWith({
          revision: nextRoom.revision,
        });
      });

      await api("put", path, owner, input).expect(409);

      await new Promise<void>((resolve) => {
        setTimeout(resolve, 300);
      });

      expect(firstChanged).toHaveBeenCalledTimes(1);
      expect(secondChanged).toHaveBeenCalledTimes(1);
      expect(outsiderChanged).not.toHaveBeenCalled();

      const refreshed = await api("get", "/me", owner).expect(200);
      expect(refreshed.body.data.revision).toBe(nextRoom.revision);
      expect(
        refreshed.body.data.placements.find(
          (item: { decorationId: number }) =>
            item.decorationId === placement.decorationId,
        ),
      ).toMatchObject({
        rotationDegrees: 45,
        scalePercent: 120,
      });

      const outsiderRoom = await api("get", "/me", outsider).expect(200);
      expect(outsiderRoom.body.data.revision).toBe(0);
    } finally {
      for (const socket of sockets) socket.disconnect();
      await new Promise<void>((resolve) => io.close(() => resolve()));
      app.set("io", undefined);
    }
  }, 20_000);
});
