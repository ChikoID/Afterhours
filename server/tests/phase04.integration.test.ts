import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import request from "supertest";
import { Server } from "socket.io";

import { io as createSocket, type Socket } from "socket.io-client";

import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";

interface TestUser {
  id: number;
  cookie: string;
  tokenHash: string;
}

const ENABLED = process.env.RUN_PHASE04_INTEGRATION === "1";

const TEST_DATABASE = "afterhours_test";
const TEST_EMOTIONS = [0.8, 0.6, 0, 0];

describe.skipIf(!ENABLED)("Phase 04 — Integration Testing", () => {
  let pool: Pool | undefined;
  let httpServer: ReturnType<typeof createServer>;
  let io: Server | undefined;

  let origin: string;
  let socketUrl: string;

  let owner: TestUser;
  let reader: TestUser;
  let observer: TestUser;

  let databaseVerified = false;

  const createdUserIds: number[] = [];
  const sockets: Socket[] = [];

  async function createTestUser(): Promise<TestUser> {
    const { SESSION_COOKIE_NAME, hashSessionToken } =
      await import("../src/utils/session.js");

    const username = `phase04_${randomBytes(5).toString("hex")}`;

    const [result] = await pool!.execute<ResultSetHeader>(
      `
            INSERT INTO users (
              username,
              password_hash
            )
            VALUES (?, ?)
          `,
      [username, "test-only"],
    );

    const id = result.insertId;

    createdUserIds.push(id);

    const token = randomBytes(32).toString("hex");

    const tokenHash = hashSessionToken(token);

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
      [tokenHash, id],
    );

    return {
      id,
      tokenHash,
      cookie: `${SESSION_COOKIE_NAME}=${token}`,
    };
  }

  function get(path: string, user?: TestUser) {
    const req = request(httpServer).get(path).set("Origin", origin);

    return user ? req.set("Cookie", user.cookie) : req;
  }

  function post(path: string, user: TestUser, body: object = {}) {
    return request(httpServer)
      .post(path)
      .set("Origin", origin)
      .set("Cookie", user.cookie)
      .send(body);
  }

  async function createPrivateStory() {
    const response = await post("/api/stories", owner, {
      title: "Phase 04 integration story",
      content: "Synthetic story for testing.",
      emotions: TEST_EMOTIONS,
    }).expect(201);

    const id = response.body.data.id;

    expect(Number.isInteger(id)).toBe(true);

    return id as number;
  }

  async function createPublicStory() {
    const id = await createPrivateStory();

    await post(`/api/lanterns/${id}/release`, owner).expect(200);

    return id;
  }

  function waitForEvent(socket: Socket, event: string): Promise<unknown[]> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        socket.off(event, handler);

        reject(new Error(`Socket timeout: ${event}`));
      }, 5000);

      function handler(...args: unknown[]) {
        clearTimeout(timer);

        socket.off(event, handler);

        resolve(args);
      }

      socket.on(event, handler);
    });
  }

  function buildSocket(user?: TestUser) {
    const socket = createSocket(`${socketUrl}/lanterns`, {
      transports: ["websocket"],
      forceNew: true,
      reconnection: false,
      autoConnect: false,
      extraHeaders: {
        Origin: origin,
        ...(user ? { Cookie: user.cookie } : {}),
      },
    });

    sockets.push(socket);

    return socket;
  }

  async function connectSocket(user: TestUser) {
    const socket = buildSocket(user);

    const connected = waitForEvent(socket, "connect");

    socket.connect();

    await connected;

    return socket;
  }

  beforeAll(async () => {
    // Stop before loading the application
    // if the explicit test DB is not selected.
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

    const app = (await import("../src/app.js")).default;
    const { env } = await import("../src/config/env.js");

    const { setupLanternSocket } =
      await import("../src/sockets/lantern.socket.js");

    origin = env.CLIENT_ORIGIN;

    httpServer = createServer(app);

    io = new Server(httpServer, {
      cors: {
        origin,
        credentials: true,
      },
    });

    app.set("io", io);

    setupLanternSocket(io);

    await new Promise<void>((resolve, reject) => {
      httpServer.once("error", reject);

      httpServer.listen(0, "127.0.0.1", () => {
        httpServer.off("error", reject);
        resolve();
      });
    });

    const address = httpServer.address() as AddressInfo;

    socketUrl = `http://127.0.0.1:${address.port}`;

    owner = await createTestUser();
    reader = await createTestUser();
    observer = await createTestUser();
  }, 15000);

  afterAll(async () => {
    for (const socket of sockets) {
      socket.disconnect();
    }

    try {
      if (io) {
        await new Promise<void>((resolve) => {
          io!.close(() => resolve());
        });
      }

      if (pool && databaseVerified) {
        for (const id of createdUserIds) {
          await pool.execute("DELETE FROM stories WHERE user_id = ?", [id]);

          await pool.execute("DELETE FROM sessions WHERE user_id = ?", [id]);

          await pool.execute("DELETE FROM users WHERE id = ?", [id]);
        }
      }
    } finally {
      await pool?.end();
    }
  }, 15000);

  it("rejects unauthenticated requests", async () => {
    await get("/api/lanterns").expect(401);

    await get("/api/interactions/memories").expect(401);

    await get("/api/interactions/received").expect(401);
  });

  it("protects private stories and ownership", async () => {
    const id = await createPrivateStory();

    const response = await get("/api/lanterns", reader).expect(200);

    expect(
      response.body.data.stories.some(
        (story: { id: number }) => story.id === id,
      ),
    ).toBe(false);

    await get(`/api/stories/${id}`, reader).expect(404);

    await post(`/api/lanterns/${id}/release`, reader).expect(404);

    await post(`/api/interactions/stories/${id}/memory`, reader).expect(404);
  });

  it("publishes a story without exposing its owner", async () => {
    const id = await createPublicStory();

    const response = await get("/api/lanterns", reader).expect(200);

    const story = response.body.data.stories.find(
      (item: { id: number }) => item.id === id,
    );

    expect(story).toBeDefined();

    expect(Object.keys(story).sort()).toEqual(
      ["id", "title", "content", "emotions"].sort(),
    );

    expect(story.emotions).toEqual(TEST_EMOTIONS);
  });

  it("finds similar public stories", async () => {
    const id = await createPublicStory();

    const response = await post("/api/lanterns/discover", reader, {
      emotions: [0.6, 0.8, 0, 0],
    }).expect(200);

    const match = response.body.data.matches.find(
      (item: { id: number }) => item.id === id,
    );

    expect(match).toBeDefined();

    expect(match.similarity).toBeCloseTo(0.96);

    expect(match).not.toHaveProperty("user_id");

    const selfDiscovery = await post("/api/lanterns/discover", owner, {
      emotions: TEST_EMOTIONS,
    }).expect(200);

    expect(
      selfDiscovery.body.data.matches.some(
        (item: { id: number }) => item.id === id,
      ),
    ).toBe(false);

    await post("/api/lanterns/discover", reader, {
      emotions: [0, 0, 0, 0],
    }).expect(400);
  });

  it("saves a memory without duplicates", async () => {
    const id = await createPublicStory();

    const path = `/api/interactions/stories/${id}/memory`;

    await post(path, reader).expect(200);
    await post(path, reader).expect(200);

    const response = await get("/api/interactions/memories", reader).expect(
      200,
    );

    const memories = response.body.data.items.filter(
      (item: { storyId: number }) => item.storyId === id,
    );

    expect(memories).toHaveLength(1);
    expect(memories[0].story.id).toBe(id);

    const otherUser = await get("/api/interactions/memories", observer).expect(
      200,
    );

    expect(otherUser.body.data.items).toHaveLength(0);

    await request(httpServer)
      .delete(path)
      .set("Origin", origin)
      .set("Cookie", reader.cookie)
      .expect(200);

    const status = await get(`/api/interactions/stories/${id}`, reader).expect(
      200,
    );

    expect(status.body.data.saved).toBe(false);
  });

  it("validates support and prevents duplicates", async () => {
    const id = await createPublicStory();

    const path = `/api/interactions/stories/${id}/support`;

    await post(path, reader, {
      kind: "custom_message",
    }).expect(400);

    await post(path, owner, {
      kind: "warmth",
    }).expect(404);

    // Simulate two simultaneous requests.
    const results = await Promise.all([
      post(path, reader, {
        kind: "warmth",
      }).expect(200),

      post(path, reader, {
        kind: "warmth",
      }).expect(200),
    ]);

    expect(results[0].body.data.supportKind).toBe("warmth");

    const response = await get("/api/interactions/received", owner).expect(200);

    const messages = response.body.data.items.filter(
      (item: { storyId: number }) => item.storyId === id,
    );

    expect(messages).toHaveLength(1);

    expect(messages[0].kind).toBe("warmth");

    expect(messages[0]).not.toHaveProperty("sender_id");

    expect(messages[0]).not.toHaveProperty("senderId");

    expect(messages[0]).not.toHaveProperty("username");

    const otherInbox = await get("/api/interactions/received", observer).expect(
      200,
    );

    expect(otherInbox.body.data.items).toHaveLength(0);
  });

  it("withdraws stories and protects saved memories", async () => {
    const id = await createPublicStory();

    await post(`/api/interactions/stories/${id}/memory`, reader).expect(200);

    await post(`/api/lanterns/${id}/withdraw`, reader).expect(404);

    await post(`/api/lanterns/${id}/withdraw`, owner).expect(200);

    const response = await get("/api/interactions/memories", reader).expect(
      200,
    );

    const memory = response.body.data.items.find(
      (item: { storyId: number }) => item.storyId === id,
    );

    expect(memory.story).toBeNull();

    await post(`/api/interactions/stories/${id}/support`, reader, {
      kind: "heard",
    }).expect(404);

    await get(`/api/stories/${id}`, owner).expect(200);
  });

  it("hides reported stories across public features", async () => {
    const id = await createPublicStory();

    await post(`/api/interactions/stories/${id}/memory`, reader).expect(200);

    await post(`/api/lanterns/${id}/report`, reader, {
      reason: "privacy",
    }).expect(200);

    const lake = await get("/api/lanterns", reader).expect(200);

    expect(
      lake.body.data.stories.some((item: { id: number }) => item.id === id),
    ).toBe(false);

    const discovery = await post("/api/lanterns/discover", reader, {
      emotions: TEST_EMOTIONS,
    }).expect(200);

    expect(
      discovery.body.data.matches.some(
        (item: { id: number }) => item.id === id,
      ),
    ).toBe(false);

    const response = await get("/api/interactions/memories", reader).expect(
      200,
    );

    const memory = response.body.data.items.find(
      (item: { storyId: number }) => item.storyId === id,
    );

    expect(memory.story).toBeNull();

    await get(`/api/interactions/stories/${id}`, reader).expect(404);

    await post(`/api/lanterns/${id}/withdraw`, owner).expect(200);

    await post(`/api/lanterns/${id}/release`, owner).expect(404);
  });

  it("rejects an untrusted request origin", async () => {
    await request(httpServer)
      .post("/api/lanterns/discover")
      .set("Origin", "https://untrusted.example")
      .set("Cookie", reader.cookie)
      .send({
        emotions: TEST_EMOTIONS,
      })
      .expect(403);
  });

  it("rejects unauthenticated sockets", async () => {
    const socket = buildSocket();

    const rejected = waitForEvent(socket, "connect_error");

    socket.connect();

    await rejected;

    expect(socket.connected).toBe(false);
  }, 10000);

  it("broadcasts lantern publication in realtime", async () => {
    const socket = await connectSocket(reader);

    const id = await createPrivateStory();

    const [args] = await Promise.all([
      waitForEvent(socket, "lantern:released"),

      post(`/api/lanterns/${id}/release`, owner).expect(200),
    ]);

    // No private story payload.
    expect(args).toHaveLength(0);

    socket.disconnect();
  }, 15000);

  it("delivers support only to the story owner", async () => {
    const ownerSocket = await connectSocket(owner);

    const readerSocket = await connectSocket(reader);

    const observerSocket = await connectSocket(observer);

    const readerSpy = vi.fn();
    const observerSpy = vi.fn();

    readerSocket.on("support:received", readerSpy);

    observerSocket.on("support:received", observerSpy);

    const id = await createPublicStory();

    const [args] = await Promise.all([
      waitForEvent(ownerSocket, "support:received"),

      post(`/api/interactions/stories/${id}/support`, reader, {
        kind: "peace",
      }).expect(200),
    ]);

    expect(args).toHaveLength(0);

    // Observe a short window for unintended delivery.
    await new Promise((resolve) => setTimeout(resolve, 250));

    expect(readerSpy).not.toHaveBeenCalled();
    expect(observerSpy).not.toHaveBeenCalled();

    ownerSocket.disconnect();
    readerSocket.disconnect();
    observerSocket.disconnect();
  }, 15000);
});
