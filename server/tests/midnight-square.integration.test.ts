import { beforeAll, afterAll, describe, expect, it } from "vitest";

import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import request from "supertest";

import type { Server } from "socket.io";
import { io as createSocket, type Socket } from "socket.io-client";

import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";

interface TestUser {
  id: number;
  cookie: string;
  tokenHash: string;
}

type TestVector = [number, number, number, number];

const ENABLED = process.env.RUN_PHASE06_INTEGRATION === "1";

const TEST_DATABASE = "afterhours_test";

const API = "/api/midnight-square";

describe.skipIf(!ENABLED)("Midnight Square — Integration Testing", () => {
  let pool: Pool | undefined;
  let httpServer: ReturnType<typeof createServer>;
  let socketServer: Server | undefined;

  let baseUrl: string;
  let origin: string;

  let databaseVerified = false;

  const createdUserIds: number[] = [];
  const createdTopicIds: number[] = [];
  const sockets: Socket[] = [];

  async function createTestUser(): Promise<TestUser> {
    const { SESSION_COOKIE_NAME, hashSessionToken } =
      await import("../src/utils/session.js");

    const username = `square_test_${randomBytes(8).toString("hex")}`;

    const [created] = await pool!.execute<ResultSetHeader>(
      `
          INSERT INTO users (username, password)
          VALUES (?, ?)
        `,
      [username, "test-only"],
    );

    const id = created.insertId;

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
            DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 HOUR)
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

  async function createTopic(active = true) {
    const slug = `square-test-${randomBytes(8).toString("hex")}`;

    const [created] = await pool!.execute<ResultSetHeader>(
      `
          INSERT INTO square_topics (
            slug,
            name,
            description,
            is_active
          )
          VALUES (?, ?, ?, ?)
        `,
      [slug, "Integration Test", "Temporary test topic", active],
    );

    createdTopicIds.push(created.insertId);

    return created.insertId;
  }

  async function seedPost(
    user: TestUser,
    topicId: number,
    perspective: TestVector | null,
    status: "visible" | "hidden" = "visible",
  ) {
    const [created] = await pool!.execute<ResultSetHeader>(
      `
          INSERT INTO square_posts (
            user_id,
            topic_id,
            title,
            content,
            perspective_vector,
            moderation_status
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `,
      [
        user.id,
        topicId,
        "Integration test discussion",
        "This is a temporary integration test discussion.",
        perspective ? JSON.stringify(perspective) : null,
        status,
      ],
    );

    return created.insertId;
  }

  function api(
    method: "get" | "post" | "delete",
    path: string,
    user?: TestUser,
    body?: object,
    requestOrigin = origin,
  ) {
    const req = request(baseUrl)
      [method](`${API}${path}`)
      .set("Origin", requestOrigin);

    if (user) {
      req.set("Cookie", user.cookie);
    }

    if (body) {
      req.send(body);
    }

    return req;
  }

  function postInput(topicId: number, perspective: TestVector | null = null) {
    return {
      topicId,
      title: "A thoughtful discussion",
      content: "Let us consider another point of view.",
      perspective,
    };
  }

  function makeSocket(user?: TestUser, requestOrigin = origin) {
    const socket = createSocket(`${baseUrl}/midnight-square`, {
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

  function waitForEvent(
    socket: Socket,
    event: string,
    timeout = 5000,
  ): Promise<unknown[]> {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        socket.off(event, handler);

        reject(new Error(`Timed out waiting for ${event}`));
      }, timeout);

      function handler(...args: unknown[]) {
        clearTimeout(timer);

        socket.off(event, handler);

        resolve(args);
      }

      socket.on(event, handler);
    });
  }

  async function connectSquareSocket(user: TestUser) {
    const socket = makeSocket(user);

    const ready = waitForEvent(socket, "square:ready");

    socket.connect();

    expect(await ready).toEqual([]);

    return socket;
  }

  beforeAll(async () => {
    // Guard: prevent tests from using the main database.
    if (process.env.DB_NAME !== TEST_DATABASE) {
      throw new Error("Integration testing requires afterhours_test.");
    }

    const database = await import("../src/config/database.js");

    pool = database.pool;

    const [dbRows] = await pool.query<RowDataPacket[]>(
      "SELECT DATABASE() AS name",
    );

    if (dbRows[0]?.name !== TEST_DATABASE) {
      throw new Error("Unsafe database connection detected.");
    }

    databaseVerified = true;

    const [tables] = await pool.query<RowDataPacket[]>(
      `
          SELECT COUNT(*) AS total
          FROM information_schema.tables
          WHERE table_schema = DATABASE()
            AND table_name IN (
              'square_topics',
              'square_posts',
              'square_replies',
              'square_post_reports',
              'square_reply_reports'
            )
        `,
    );

    const [columns] = await pool.query<RowDataPacket[]>(
      `
          SELECT COUNT(*) AS total
          FROM information_schema.columns
          WHERE table_schema = DATABASE()
            AND table_name = 'square_posts'
            AND column_name = 'perspective_vector'
        `,
    );

    if (Number(tables[0].total) !== 5 || Number(columns[0].total) !== 1) {
      throw new Error("Apply migrations 008, 009 and 010 before testing.");
    }

    const app = (await import("../src/app.js")).default;

    const { env } = await import("../src/config/env.js");

    const { initializeSocket } = await import("../src/sockets/index.js");

    const { setupMidnightSquareSocket } =
      await import("../src/sockets/midnight-square.socket.js");

    origin = env.CLIENT_ORIGIN;

    httpServer = createServer(app);

    socketServer = initializeSocket(httpServer);

    app.set("io", socketServer);

    setupMidnightSquareSocket(socketServer);

    await new Promise<void>((resolve, reject) => {
      httpServer.once("error", reject);

      httpServer.listen(0, "127.0.0.1", () => {
        httpServer.off("error", reject);
        resolve();
      });
    });

    const address = httpServer.address() as AddressInfo;

    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 15_000);

  afterAll(async () => {
    try {
      for (const socket of sockets) {
        socket.disconnect();
      }

      if (socketServer) {
        await new Promise<void>((resolve) => {
          socketServer!.close(() => resolve());
        });
      } else if (httpServer?.listening) {
        await new Promise<void>((resolve) => {
          httpServer.close(() => resolve());
        });
      }
    } finally {
      try {
        if (pool && databaseVerified) {
          // Delete only fixtures created by this test suite.
          for (const id of createdUserIds) {
            await pool.execute("DELETE FROM users WHERE id = ?", [id]);
          }

          // Posts are removed through user foreign keys.
          for (const id of createdTopicIds) {
            await pool.execute("DELETE FROM square_topics WHERE id = ?", [id]);
          }
        }
      } finally {
        await pool?.end();
      }
    }
  }, 15_000);

  it("protects public discussion endpoints and validates input", async () => {
    const owner = await createTestUser();
    const topicId = await createTopic();
    const inactiveTopicId = await createTopic(false);

    await api("get", "/topics").expect(401);

    await api("get", "/contributions").expect(401);

    const topics = await api("get", "/topics", owner).expect(200);

    expect(topics.body.data).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: topicId })]),
    );

    expect(topics.body.data).not.toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: inactiveTopicId }),
      ]),
    );

    await api(
      "post",
      "/posts",
      owner,
      postInput(topicId),
      "https://untrusted.example",
    ).expect(403);

    await api("post", "/posts", owner, {
      ...postInput(topicId),
      perspective: [0, 0, 0, 0],
    }).expect(400);

    await api("post", "/posts", owner, postInput(inactiveTopicId)).expect(404);

    await api("get", "/posts?beforeId=invalid", owner).expect(400);

    await api("get", "/contributions?kind=invalid", owner).expect(400);
  });

  it("publishes anonymous discussions, ranks perspectives and handles reports", async () => {
    const writer = await createTestUser();
    const reader = await createTestUser();

    const topicId = await createTopic();

    const created = await api(
      "post",
      "/posts",
      writer,
      postInput(topicId, [0.8, 0.6, 0, 0]),
    ).expect(201);

    const postId = created.body.data.id as number;

    const ownPostId = await seedPost(reader, topicId, [0.6, 0.8, 0, 0]);

    const orthogonalId = await seedPost(writer, topicId, [0, 0, 1, 0]);

    const hiddenId = await seedPost(
      writer,
      topicId,
      [0.6, 0.8, 0, 0],
      "hidden",
    );

    const noVectorId = await seedPost(writer, topicId, null);

    const board = await api("get", `/posts?topicId=${topicId}`, reader).expect(
      200,
    );

    const publicPost = board.body.data.posts.find(
      (item: { id: number }) => item.id === postId,
    );

    expect(publicPost).toEqual({
      id: postId,

      topic: {
        id: topicId,
        slug: expect.any(String),
        name: "Integration Test",
      },

      title: "A thoughtful discussion",

      content: "Let us consider another point of view.",

      perspective: [0.8, 0.6, 0, 0],

      createdAt: expect.any(String),
    });

    expect(board.headers["cache-control"]).toBe("no-store");

    const discovery = await api("post", "/perspectives/discover", reader, {
      topicId,
      perspective: [0.6, 0.8, 0, 0],
    }).expect(200);

    const data = discovery.body.data;

    expect(data.candidateCount).toBe(2);

    expect(data.matchCount).toBe(1);

    expect(data.minimumSimilarity).toBe(0.7);

    expect(data.items).toHaveLength(1);

    expect(data.items[0].post.id).toBe(postId);

    expect(data.items[0].similarity).toBeCloseTo(0.96);

    expect(data.items[0].post).toEqual(publicPost);

    const resultIds = data.items.map(
      (item: { post: { id: number } }) => item.post.id,
    );

    for (const id of [ownPostId, orthogonalId, hiddenId, noVectorId]) {
      expect(resultIds).not.toContain(id);
    }

    await api("post", "/perspectives/discover", reader, {
      perspective: [0, 0, 0, 0],
    }).expect(400);

    // Reporting another user's contribution.
    await api("post", `/posts/${postId}/report`, reader, {
      reason: "privacy",
    }).expect(201);

    // Duplicate report.
    await api("post", `/posts/${postId}/report`, reader, {
      reason: "privacy",
    }).expect(409);

    // A user cannot report their own post.
    await api("post", `/posts/${postId}/report`, writer, {
      reason: "privacy",
    }).expect(404);

    // Reporting does not hide a post automatically.
    const reportedThread = await api(
      "get",
      `/posts/${postId}/replies`,
      reader,
    ).expect(200);

    expect(reportedThread.body.data.replies).toEqual([]);

    // Hidden posts do not expose their threads.
    await api("get", `/posts/${hiddenId}/replies`, reader).expect(404);
  });

  it("paginates threads and protects personal contributions", async () => {
    const owner = await createTestUser();
    const reader = await createTestUser();

    const topicId = await createTopic();

    const postIds: number[] = [];

    for (let index = 0; index < 13; index++) {
      postIds.push(await seedPost(owner, topicId, null));
    }

    const postId = postIds[12];

    // Public post pagination: 12 + 1.
    const firstBoard = await api(
      "get",
      `/posts?topicId=${topicId}`,
      reader,
    ).expect(200);

    expect(firstBoard.body.data.posts).toHaveLength(12);

    expect(firstBoard.body.data.nextCursor).not.toBeNull();

    const secondBoard = await api(
      "get",
      `/posts?topicId=${topicId}&beforeId=${firstBoard.body.data.nextCursor}`,
      reader,
    ).expect(200);

    expect(secondBoard.body.data.posts).toHaveLength(1);

    expect(secondBoard.body.data.posts[0].id).toBe(postIds[0]);

    expect(secondBoard.body.data.nextCursor).toBeNull();

    // Personal journal pagination.
    const firstJournal = await api(
      "get",
      "/contributions?kind=posts",
      owner,
    ).expect(200);

    expect(firstJournal.body.data.items).toHaveLength(12);

    const secondJournal = await api(
      "get",
      `/contributions?kind=posts&beforeId=${firstJournal.body.data.nextCursor}`,
      owner,
    ).expect(200);

    expect(secondJournal.body.data.items).toHaveLength(1);

    expect(secondJournal.body.data.items[0].id).toBe(postIds[0]);

    const otherJournal = await api(
      "get",
      "/contributions?kind=posts",
      reader,
    ).expect(200);

    expect(otherJournal.body.data.items).toEqual([]);

    // Seed 21 replies without bypassing API rate limits
    // in production code.
    const replyIds: number[] = [];

    for (let index = 0; index < 21; index++) {
      const [created] = await pool!.execute<ResultSetHeader>(
        `
            INSERT INTO square_replies (
              post_id,
              user_id,
              content
            )
            VALUES (?, ?, ?)
          `,
        [postId, reader.id, `Test response number ${index + 1}`],
      );

      replyIds.push(created.insertId);
    }

    const latestReplyId = replyIds[20];

    const thread = await api("get", `/posts/${postId}/replies`, owner).expect(
      200,
    );

    expect(thread.body.data.replies).toHaveLength(20);

    expect(thread.body.data.replies[0]).toEqual({
      id: latestReplyId,
      content: "Test response number 21",
      createdAt: expect.any(String),
    });

    const olderThread = await api(
      "get",
      `/posts/${postId}/replies?beforeId=${thread.body.data.nextCursor}`,
      owner,
    ).expect(200);

    expect(olderThread.body.data.replies).toHaveLength(1);

    expect(olderThread.body.data.replies[0].id).toBe(replyIds[0]);

    expect(olderThread.body.data.nextCursor).toBeNull();

    // Report belongs to its actual discussion.
    await api(
      "post",
      `/posts/${postIds[0]}/replies/${latestReplyId}/report`,
      owner,
      { reason: "other" },
    ).expect(404);

    await api(
      "post",
      `/posts/${postId}/replies/${latestReplyId}/report`,
      owner,
      { reason: "other" },
    ).expect(201);

    await api(
      "post",
      `/posts/${postId}/replies/${latestReplyId}/report`,
      owner,
      { reason: "other" },
    ).expect(409);

    // Ownership is validated server-side.
    await api(
      "delete",
      `/contributions/replies/${latestReplyId}`,
      owner,
    ).expect(404);

    await api("delete", `/contributions/posts/${postId}`, reader).expect(404);

    // Owners can withdraw their own contributions.
    await api(
      "delete",
      `/contributions/replies/${latestReplyId}`,
      reader,
    ).expect(200);

    const [replyRows] = await pool!.execute<RowDataPacket[]>(
      `
          SELECT moderation_status
          FROM square_replies
          WHERE id = ?
        `,
      [latestReplyId],
    );

    expect(replyRows[0].moderation_status).toBe("deleted");

    const repliesAfterWithdrawal = await api(
      "get",
      `/posts/${postId}/replies`,
      owner,
    ).expect(200);

    expect(repliesAfterWithdrawal.body.data.replies).not.toEqual(
      expect.arrayContaining([expect.objectContaining({ id: latestReplyId })]),
    );

    // Simulate manual moderation using test fixtures only.
    await pool!.execute(
      `
          UPDATE square_posts
          SET moderation_status = 'hidden'
          WHERE id = ? AND user_id = ?
        `,
      [postId, owner.id],
    );

    await api("get", `/posts/${postId}/replies`, reader).expect(404);

    await api("post", `/posts/${postId}/replies`, reader, {
      content: "A new test response",
    }).expect(404);

    const privatePosts = await api(
      "get",
      "/contributions?kind=posts",
      owner,
    ).expect(200);

    expect(privatePosts.body.data.items[0]).toMatchObject({
      id: postId,
      moderationStatus: "hidden",
      publiclyVisible: false,
    });

    const privateReplies = await api(
      "get",
      "/contributions?kind=replies",
      reader,
    ).expect(200);

    expect(privateReplies.body.data.items[0]).toMatchObject({
      postId,
      title: null,
      publiclyVisible: false,
    });

    await api("delete", `/contributions/posts/${postId}`, owner).expect(200);

    await api("delete", `/contributions/posts/${postId}`, owner).expect(404);

    const [postRows] = await pool!.execute<RowDataPacket[]>(
      `
          SELECT moderation_status
          FROM square_posts
          WHERE id = ?
        `,
      [postId],
    );

    expect(postRows[0].moderation_status).toBe("deleted");
  }, 15_000);

  it("synchronizes posts, replies and withdrawals without exposing private data", async () => {
    const owner = await createTestUser();
    const reader = await createTestUser();

    const topicId = await createTopic();

    const [ownerTab, readerTab] = await Promise.all([
      connectSquareSocket(owner),
      connectSquareSocket(reader),
    ]);

    try {
      const [ownerPostEvent, readerPostEvent, published] = await Promise.all([
        waitForEvent(ownerTab, "square:changed"),

        waitForEvent(readerTab, "square:changed"),

        api("post", "/posts", owner, postInput(topicId)).expect(201),
      ]);

      expect(ownerPostEvent).toEqual(["posts"]);

      expect(readerPostEvent).toEqual(["posts"]);

      const postId = published.body.data.id as number;

      const [ownerReplyEvent, readerReplyEvent, reply] = await Promise.all([
        waitForEvent(ownerTab, "square:changed"),

        waitForEvent(readerTab, "square:changed"),

        api("post", `/posts/${postId}/replies`, reader, {
          content: "Thank you for sharing your perspective.",
        }).expect(201),
      ]);

      expect(ownerReplyEvent).toEqual(["replies"]);

      expect(readerReplyEvent).toEqual(["replies"]);

      const replyId = reply.body.data.id as number;

      const [withdraw1, withdraw2] = await Promise.all([
        waitForEvent(ownerTab, "square:changed"),

        waitForEvent(readerTab, "square:changed"),

        api("delete", `/contributions/replies/${replyId}`, reader).expect(200),
      ]);

      expect(withdraw1).toEqual(["replies"]);

      expect(withdraw2).toEqual(["replies"]);

      // Revoke reader's session in the test database.
      await pool!.execute("DELETE FROM sessions WHERE token_hash = ?", [
        reader.tokenHash,
      ]);

      let expiredSessionEvents = 0;

      readerTab.on("square:changed", () => {
        expiredSessionEvents++;
      });

      const [ownerWithdrawal] = await Promise.all([
        waitForEvent(ownerTab, "square:changed"),

        waitForEvent(readerTab, "disconnect"),

        api("delete", `/contributions/posts/${postId}`, owner).expect(200),
      ]);

      expect(ownerWithdrawal).toEqual(["posts"]);

      expect(expiredSessionEvents).toBe(0);

      expect(readerTab.connected).toBe(false);

      await api("get", "/contributions", reader).expect(401);
    } finally {
      ownerTab.disconnect();
      readerTab.disconnect();
    }
  }, 15_000);

  it("rejects sockets without sessions or trusted origins", async () => {
    const user = await createTestUser();

    const guest = makeSocket();

    const untrusted = makeSocket(user, "https://untrusted.example");

    try {
      const guestError = waitForEvent(guest, "connect_error");

      const originError = waitForEvent(untrusted, "connect_error");

      guest.connect();
      untrusted.connect();

      const [guestResult, originResult] = await Promise.all([
        guestError,
        originError,
      ]);

      expect(guestResult[0]).toMatchObject({
        message: "Authentication required",
      });

      expect(originResult[0]).toMatchObject({
        message: expect.stringMatching(
          /Origin not allowed|websocket error|Unexpected server response/,
        ),
      });

      expect(guest.connected).toBe(false);

      expect(untrusted.connected).toBe(false);
    } finally {
      guest.disconnect();
      untrusted.disconnect();
    }
  }, 15_000);
});
