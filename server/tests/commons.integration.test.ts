import { expect, it } from "vitest";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { ResultSetHeader } from "mysql2/promise";
import { Server } from "socket.io";
import { io, type Socket } from "socket.io-client";
import type { Player, Wallet } from "@afterhours/matrix";

function event<T>(socket: Socket, name: string) {
  return new Promise<T>((resolve,reject) => {
    const timer = setTimeout(() => reject(new Error(name)), 3500);
    socket.once(name, data => { clearTimeout(timer); resolve(data); });
  });
}

it.skipIf(process.env.RUN_COMMONS !== "1")("syncs two players, limits proximity and commits exactly once", async () => {
  if (process.env.DB_NAME !== "afterhours_test") throw new Error("Test database required");
  const { pool } = await import("../src/config/database.js");
  const { setupCommons } = await import("../src/sockets/commons.socket.js");
  const { SESSION_COOKIE_NAME, hashSessionToken } = await import("../src/utils/session.js");
  const { createSession } = await import("../src/repositories/session.repository.js");
  const { env } = await import("../src/config/env.js");
  const { transact } = await import("../src/repositories/commons.repository.js");
  const http = createServer();
  const server = new Server(http);
  setupCommons(server);
  await new Promise<void>(resolve => http.listen(0,"127.0.0.1",resolve));
  const address = http.address();
  if (!address || typeof address === "string") throw new Error();
  const ids: number[] = [];
  const clients: Socket[] = [];
  function connect(token: string) {
    const socket = io("http://127.0.0.1:" + addressPort + "/commons", {
      extraHeaders: { Origin: env.CLIENT_ORIGIN, Cookie: SESSION_COOKIE_NAME + "=" + token },
      forceNew: true, reconnection: false,
    });
    clients.push(socket);
    return socket;
  }
  const addressPort = address.port;
  async function join() {
    const token = randomBytes(32).toString("hex");
    const [row] = await pool.execute<ResultSetHeader>("INSERT INTO users(username,password) VALUES (?,?)",["play_"+token.slice(0,12),"test-only"]);
    ids.push(row.insertId);
    await createSession(row.insertId,hashSessionToken(token));
    const socket = connect(token);
    await event(socket,"welcome");
    return { socket, token };
  }
  try {
    await event(connect("bad"),"connect_error");
    const {socket:a,token} = await join();
    const {socket:b} = await join();
    const line = event<{text:string}>(b,"line");
    a.emit("say",{scope:"near",text:"hello"});
    expect((await line).text).toBe("hello");
    a.emit("step","up"); // pond
    for (let i=1;i<=6;i++) {
      await new Promise(resolve => setTimeout(resolve,190));
      const move = event<Player>(b,"presence");
      a.emit("step","right");
      a.emit("step","right");
      expect(await move).toMatchObject({x:12+i,y:9});
    }
    const received: string[] = [];
    b.on("line", msg => received.push(msg.text));
    const echo = event(a,"line");
    a.emit("say",{scope:"near",text:"private"});
    await echo;
    await new Promise(resolve => setTimeout(resolve,950));
    const global = event(b,"line");
    a.emit("say",{scope:"world",text:"public"});
    await global;
    expect(received).toEqual(["public"]);
    const id = ids[0];
    await expect(transact(id,{kind:"equip",value:"crown",revision:0})).rejects.toThrow();
    await expect(transact(id,{kind:"buy",value:"mint",revision:0})).rejects.toThrow();
    const exchange = {kind:"exchange",value:"Stardust",revision:0};
    const results = await Promise.allSettled([transact(id,exchange),transact(id,exchange)]);
    expect(results.filter(r=>r.status==="fulfilled")).toHaveLength(1);
    expect((await transact(id)).wallet).toMatchObject({coins:1,balance:[45,20,10]});
    for (let revision=1;revision<4;revision++) {
      await transact(id,{kind:"exchange",value:revision===1?"Moonlight":"Warmth",revision});
    }
    const bought = event<Wallet>(a,"wallet");
    a.emit("action",{kind:"buy",value:"beanie",revision:4,price:-100});
    expect(await bought).toMatchObject({coins:0,balance:[45,18,8],items:["beanie"]});
    await transact(id,{kind:"skin",value:2,revision:5});
    await new Promise(resolve => setTimeout(resolve,240));
    const changed = event<Player>(b,"presence");
    a.emit("action",{kind:"equip",value:"beanie",revision:6});
    expect(await changed).toMatchObject({hat:"beanie",skin:2});
    const leave = event(b,"leave");
    a.disconnect();
    await leave;
    const again = await event<{wallet:Wallet;players:Player[]}>(connect(token),"welcome");
    expect(again.wallet).toMatchObject({coins:0,hat:"beanie",skin:2,items:["beanie"]});
    expect(again.players.find(p=>p.id===id)?.x).toBe(18);
  } finally {
    clients.forEach(s=>s.disconnect());
    await server.close();
    for (const id of ids) await pool.execute("DELETE FROM users WHERE id=?",[id]);
    await pool.end();
  }
},20000);
