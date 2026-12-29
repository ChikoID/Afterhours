import type { RowDataPacket } from "mysql2/promise";
import { commonsShop, exchanges, skinColors, type Wallet } from "@afterhours/matrix";
import { pool } from "../config/database.js";

export class InvalidAction extends Error {}

export async function transact(id: number, action?: Record<string, unknown>) {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const [[room]] = await db.execute<RowDataPacket[]>(
      "SELECT stardust, moonlight, warmth, revision FROM personal_rooms WHERE user_id=? FOR UPDATE", [id]);
    if (!room) throw new InvalidAction();
    await db.execute("INSERT INTO commons_characters (user_id) VALUES (?) ON DUPLICATE KEY UPDATE user_id=user_id", [id]);
    const [[row]] = await db.execute<RowDataPacket[]>(
      "SELECT * FROM commons_characters WHERE user_id=? FOR UPDATE", [id]);
    const [owned] = await db.execute<RowDataPacket[]>("SELECT item FROM commons_items WHERE user_id=?", [id]);
    const wallet: Wallet = {
      coins: row.coins, revision: row.revision, outfit: row.outfit, skin: row.skin, hat: row.hat,
      items: owned.map(r => r.item), balance: [room.stardust, room.moonlight, room.warmth],
    };
    let roomRevision: number | undefined;
    if (action !== undefined) {
      if (!action || action.revision !== wallet.revision) throw new InvalidAction();
      const { kind, value } = action;
      if (kind === "exchange") {
        const index = exchanges.findIndex(e => e.resource === value);
        const rate = exchanges[index];
        // One fixed lot per revision. No client-provided prices, quantities or credits.
        if (!rate || wallet.balance[index] < rate.cost || wallet.coins >= 1000000) throw new InvalidAction();
        wallet.balance[index] -= rate.cost;
        wallet.coins++;
        await db.execute(
          "UPDATE personal_rooms SET stardust=?, moonlight=?, warmth=?, revision=revision+1 WHERE user_id=?",
          [...wallet.balance, id]);
        roomRevision = room.revision + 1;
      } else if (kind === "skin") {
        if (typeof value !== "number" || !Number.isInteger(value) || !skinColors[value]) throw new InvalidAction();
        wallet.skin = value;
      } else {
        const item = commonsShop.find(i => i.id === value);
        if (!item) throw new InvalidAction();
        const available = item.price === 0 || wallet.items.includes(item.id);
        if (kind === "buy") {
          if (available || wallet.coins < item.price) throw new InvalidAction();
          await db.execute("INSERT INTO commons_items (user_id,item) VALUES (?,?)", [id,item.id]);
          wallet.items.push(item.id);
          wallet.coins -= item.price;
        } else if (kind === "equip" && available) {
          wallet[item.slot] = item.id;
        } else throw new InvalidAction();
      }
      wallet.revision++;
      await db.execute("UPDATE commons_characters SET coins=?, revision=?, outfit=?, hat=?, skin=? WHERE user_id=?",
        [wallet.coins,wallet.revision,wallet.outfit,wallet.hat,wallet.skin,id]);
    }
    await db.commit();
    return { wallet, roomRevision, x: Number(row.x), y: Number(row.y) };
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    db.release();
  }
}

export function savePosition(id: number, x: number, y: number) {
  return pool.execute("UPDATE commons_characters SET x=?, y=? WHERE user_id=?", [x,y,id]);
}
