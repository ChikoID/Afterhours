import type { Server } from "socket.io";
import { maskProfanity } from "@afterhours/matrix";
import { chatRadius, directions, stepMs, tile, type Direction, type Player } from "@afterhours/matrix";
import { env } from "../config/env.js";
import { SESSION_COOKIE_NAME, hashSessionToken } from "../utils/session.js";
import { findSessionUser } from "../repositories/session.repository.js";
import { initializePersonalRoom } from "../repositories/room-inventory.repository.js";
import { InvalidAction, savePosition, transact } from "../repositories/commons.repository.js";
import { notifyRoomOwner } from "./personal-room.socket.js";

export function setupCommons(io: Server) {
  const world = io.of("/commons");
  const players = new Map<number, Player>();
  const saves = new Map<number, Promise<void>>();
  world.use(async (socket, next) => {
    try {
      const { origin, cookie } = socket.handshake.headers;
      const prefix = SESSION_COOKIE_NAME + "=";
      const token = cookie?.split(";").map(s => s.trim()).find(s => s.startsWith(prefix))?.slice(prefix.length);
      if (origin !== env.CLIENT_ORIGIN || !token || !/^[a-f0-9]{64}$/.test(token)) throw new Error();
      const hash = hashSessionToken(token);
      const user = await findSessionUser(hash);
      if (!user) throw new Error();
      socket.data.hash = hash;
      socket.data.user = user;
    } catch {
      return next(new Error("auth"));
    }
    try {
      const id = socket.data.user.id;
      await initializePersonalRoom(id);
      await saves.get(id);
      socket.data.initial = await transact(id);
      next();
    } catch {
      next(new Error("unavailable"));
    }
  });

  world.on("connection", socket => {
    const { id, username: accountName } = socket.data.user;
    const username = maskProfanity(accountName);
    const { wallet, x, y } = socket.data.initial;
    const previous = players.get(id);
    const player: Player = { id, username, x: previous?.x ?? x, y: previous?.y ?? y,
      outfit: wallet.outfit, skin: wallet.skin, hat: wallet.hat };
    // Spread new arrivals over the promenade instead of hiding them behind one another.
    if (!previous) {
      const occupied = new Set([...players.values()].map(p => p.y * 25 + p.x));
      if (occupied.has(player.y * 25 + player.x)) {
        for (let i = 1; i <= 23; i++) {
          const column = 12 + (i % 2 ? -1 : 1) * Math.ceil(i / 2);
          if (column > 0 && !occupied.has(9 * 25 + column)) {
            player.x = column;
            player.y = 9;
            break;
          }
        }
      }
    }
    players.set(id, player);
    for (const other of world.sockets.values()) {
      if (other !== socket && other.data.user.id === id) other.disconnect();
    }
    const broadcast = () => world.emit("presence", player);
    socket.emit("welcome", { id, wallet, players: [...players.values()] });
    broadcast();
    let moved = false;
    let nextMove = 0;
    let nextChat = 0;
    let nextAction = 0;
    let busy = false;
    const valid = async () => {
      const user = await findSessionUser(socket.data.hash).catch(() => null);
      if (!socket.connected || user?.id !== id) {
        socket.disconnect();
        return false;
      }
      return true;
    };
    function checkpoint() {
      if (!moved) return;
      moved = false;
      const { x, y } = player;
      const save = (saves.get(id) ?? Promise.resolve())
        .then(() => savePosition(id, x, y))
        .then(() => {}, () => {
          moved = true;
          socket.emit("problem", "unavailable");
        }).finally(() => { if (saves.get(id) === save) saves.delete(id); });
      saves.set(id, save);
    }
    const timer = setInterval(async () => {
      if (await valid()) checkpoint();
    }, 10000);
    socket.on("disconnect", () => {
      clearInterval(timer);
      if (players.get(id) !== player) return;
      players.delete(id);
      checkpoint();
      world.emit("leave", id);
    });

    socket.on("step", (dir: unknown) => {
      const now = performance.now();
      // Absorb minor arrival jitter while keeping the original sustained rate.
      if (now + 35 < nextMove || typeof dir !== "string" || !Object.hasOwn(directions, dir)) return;
      nextMove = Math.max(nextMove, now) + stepMs;
      const [dx, dy] = directions[dir as Direction];
      const x = player.x + dx, y = player.y + dy;
      if (!["grass","path"].includes(tile(x,y))) return;
      player.x = x;
      player.y = y;
      moved = true;
      broadcast();
    });

    socket.on("say", async data => {
      const now = performance.now();
      if (now < nextChat) return socket.emit("problem", "slow");
      nextChat = now + 900;
      const text = typeof data?.text === "string" ? data.text.trim() : "";
      const scope = data?.scope;
      if (!text || text.length > 180 || /[\p{Cc}\p{Cf}]/u.test(text) ||
          (scope !== "world" && scope !== "near")) return socket.emit("problem", "invalid");
      if (!await valid()) return;
      const filteredText = maskProfanity(text);
      for (const peer of world.sockets.values()) {
        const target = players.get(peer.data.user.id);
        if (target && (scope === "world" || Math.hypot(target.x-player.x,target.y-player.y) <= chatRadius)) {
          peer.emit("line", { username, text: filteredText, scope });
        }
      }
    });

    socket.on("action", async data => {
      if (busy || performance.now() < nextAction) return socket.emit("problem", "slow");
      busy = true;
      nextAction = performance.now() + 200;
      try {
        if (!await valid()) return;
        if (!data || typeof data !== "object") throw new InvalidAction();
        const { wallet, roomRevision } = await transact(id, data);
        socket.emit("wallet", wallet);
        const current = players.get(id);
        if (current) {
          Object.assign(current, { outfit: wallet.outfit, skin: wallet.skin, hat: wallet.hat });
          world.emit("presence", current);
        }
        if (roomRevision !== undefined) void notifyRoomOwner(io, id, roomRevision).catch(() => {});
      } catch (error) {
        socket.emit("problem", error instanceof InvalidAction ? "invalid" : "unavailable");
        try { socket.emit("wallet", (await transact(id)).wallet); } catch { socket.disconnect(); }
      } finally {
        busy = false;
      }
    });
  });
}
