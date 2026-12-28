import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import request from "supertest";
import type { Server } from "socket.io";
import {
  io as createSocket,
  type Socket,
} from "socket.io-client";

import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";

interface TestUser {
  id: number;
  cookie: string;
  tokenHash: string;
}

const ENABLED = process.env.RUN_PHASE05_INTEGRATION === "1";
const TEST_DATABASE = "afterhours_test";

describe.skipIf(!ENABLED)(
  "Interactive story sessions — Integration Testing",
  () => {
    let pool: Pool | undefined;
    let httpServer: ReturnType<typeof createServer>;
    let socketServer: Server | undefined;
    let socketUrl: string;
    let origin: string;

    let owner: TestUser;
    let reader: TestUser;

    let databaseVerified = false;
    const createdUserIds: number[] = [];
    const sockets: Socket[] = [];

    async function createTestUser(): Promise<TestUser> {
      const { SESSION_COOKIE_NAME, hashSessionToken } =
        await import("../src/utils/session.js");

      const username = `story_session_${randomBytes(5).toString("hex")}`;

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
      const tokenHash = hashSessionToken(token);

      await pool!.execute(
        `
        INSERT INTO sessions (
          token_hash,
          user_id,
          expires_at
        )
        VALUES (?, ?, DATE_ADD(UTC_TIMESTAMP(), INTERVAL 1 HOUR))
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

    function makeStorySocket(
      user?: TestUser,
      requestOrigin = origin,
    ) {
      const socket = createSocket(
        `${socketUrl}/story-sessions`,
        {
          autoConnect: false,
          forceNew: true,
          reconnection: false,
          transports: ["websocket"],
          extraHeaders: {
            Origin: requestOrigin,
            ...(user ? { Cookie: user.cookie } : {}),
          },
        },
      );

      sockets.push(socket);

      return socket;
    }

    function waitForSocketEvent(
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

    async function connectStorySocket(user: TestUser) {
      const socket = makeStorySocket(user);
      const ready = waitForSocketEvent(socket, "story:ready");

      socket.connect();
      await ready;

      return socket;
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

      const [migrationRows] = await pool.query<RowDataPacket[]>(
        `
        SELECT COUNT(*) AS total
        FROM information_schema.tables
        WHERE table_schema = DATABASE()
          AND table_name IN (
            'interactive_stories',
            'interactive_story_nodes',
            'interactive_story_choices',
            'interactive_story_sessions',
            'interactive_story_steps'
          )
      `,
      );

      if (Number(migrationRows[0].total) !== 5) {
        throw new Error(
          "afterhours_test requires migrations 006 and 007 before integration tests.",
        );
      }

      const [seedRows] = await pool.query<RowDataPacket[]>(
        `
        SELECT COUNT(*) AS total
        FROM interactive_stories
        WHERE slug = 'the-last-cup'
          AND is_published = TRUE
      `,
      );

      if (Number(seedRows[0].total) !== 1) {
        throw new Error(
          "afterhours_test requires seed 006_heartbreak_cafe.sql.",
        );
      }

      const app = (await import("../src/app.js")).default;
      const { env } = await import("../src/config/env.js");
      const { initializeSocket } =
        await import("../src/sockets/index.js");
      const { setupStorySessionSocket } =
        await import("../src/sockets/story-session.socket.js");

      origin = env.CLIENT_ORIGIN;
      httpServer = createServer(app);
      socketServer = initializeSocket(httpServer);

      app.set("io", socketServer);
      setupStorySessionSocket(socketServer);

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
    }, 15000);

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

        if (pool && databaseVerified) {
          for (const id of createdUserIds) {
            await pool.execute(
              "DELETE FROM sessions WHERE user_id = ?",
              [id],
            );
            await pool.execute("DELETE FROM users WHERE id = ?", [id]);
          }
        }
      } finally {
        await pool?.end();
      }
    }, 15000);

    it("creates one session and rejects concurrent stale choices", async () => {
      const [first, second] = await Promise.all([
        post("/api/story-sessions/start", owner, {
          slug: "the-last-cup",
        }).expect(200),

        post("/api/story-sessions/start", owner, {
          slug: "the-last-cup",
        }).expect(200),
      ]);

      const session = first.body.data.session;

      expect(second.body.data.session.id).toBe(session.id);
      expect(session.revision).toBe(0);

      const choiceId = session.choices[0].id;

      await post(`/api/story-sessions/${session.id}/choose`, reader, {
        choiceId,
        expectedRevision: 0,
      }).expect(404);

      const results = await Promise.all([
        post(`/api/story-sessions/${session.id}/choose`, owner, {
          choiceId,
          expectedRevision: 0,
        }),

        post(`/api/story-sessions/${session.id}/choose`, owner, {
          choiceId,
          expectedRevision: 0,
        }),
      ]);

      expect(results.map((item) => item.status).sort((a, b) => a - b)).toEqual([
        200, 409,
      ]);

      const response = await get(
        "/api/story-sessions/by-story/the-last-cup",
        owner,
      ).expect(200);

      const resumed = response.body.data.session;

      expect(resumed.stepCount).toBe(1);
      expect(resumed.revision).toBe(1);
      expect(resumed.history).toHaveLength(1);
      expect(resumed.state[0]).toBeCloseTo(0.55);
      expect(resumed.currentNode.nodeKey).toBe("notebook");

      await post(`/api/story-sessions/${session.id}/choose`, owner, {
        choiceId,
        expectedRevision: 1,
      }).expect(404);
    });

    it("completes and restarts a story while preserving history", async () => {
      const response = await post("/api/story-sessions/start", reader, {
        slug: "the-last-cup",
      }).expect(200);

      const session = response.body.data.session;

      const firstChoice = await post(
        `/api/story-sessions/${session.id}/choose`,
        reader,
        {
          choiceId: session.choices[0].id,
          expectedRevision: session.revision,
        },
      ).expect(200);

      const next = firstChoice.body.data.session;

      const endingResponse = await post(
        `/api/story-sessions/${session.id}/choose`,
        reader,
        {
          choiceId: next.choices[0].id,
          expectedRevision: next.revision,
        },
      ).expect(200);

      const ending = endingResponse.body.data.session;

      expect(ending.status).toBe("completed");
      expect(ending.currentNode.isEnding).toBe(true);
      expect(ending.choices).toHaveLength(0);
      expect(ending.history).toHaveLength(2);

      const restartResponse = await post(
        `/api/story-sessions/${session.id}/restart`,
        reader,
        {
          expectedRevision: ending.revision,
        },
      ).expect(200);

      const restarted = restartResponse.body.data.session;

      expect(restarted.runNumber).toBe(2);
      expect(restarted.stepCount).toBe(0);
      expect(restarted.history).toHaveLength(0);
      expect(restarted.state).toEqual([0.5, 0.3, 0.2]);
      expect(restarted.revision).toBe(ending.revision + 1);

      await post(`/api/story-sessions/${session.id}/choose`, reader, {
        choiceId: restarted.choices[0].id,
        expectedRevision: ending.revision,
      }).expect(409);

      const [rows] = await pool!.query<RowDataPacket[]>(
        `
          SELECT COUNT(*) AS total
          FROM interactive_story_steps
          WHERE session_id = ?
            AND run_number = 1
        `,
        [session.id],
      );

      expect(Number(rows[0].total)).toBe(2);
    });

    it(
      "synchronizes story progress across owner tabs without leaking events",
      async () => {
        const player = await createTestUser();
        const outsider = await createTestUser();

        const [firstTab, secondTab, outsiderTab] = await Promise.all([
          connectStorySocket(player),
          connectStorySocket(player),
          connectStorySocket(outsider),
        ]);

        let outsiderEvents = 0;
        outsiderTab.on("story:changed", () => {
          outsiderEvents++;
        });

        try {
          const firstEvent = waitForSocketEvent(firstTab, "story:changed");
          const secondEvent = waitForSocketEvent(secondTab, "story:changed");

          const startResponse = await post(
            "/api/story-sessions/start",
            player,
            { slug: "the-last-cup" },
          ).expect(200);

          const [firstArgs, secondArgs] = await Promise.all([
            firstEvent,
            secondEvent,
          ]);

          const session = startResponse.body.data.session;

          expect(firstArgs).toEqual([]);
          expect(secondArgs).toEqual([]);

          const choiceEvent1 = waitForSocketEvent(firstTab, "story:changed");
          const choiceEvent2 = waitForSocketEvent(secondTab, "story:changed");

          await post(
            `/api/story-sessions/${session.id}/choose`,
            player,
            {
              choiceId: session.choices[0].id,
              expectedRevision: session.revision,
            },
          ).expect(200);

          await Promise.all([choiceEvent1, choiceEvent2]);

          const syncedResponse = await get(
            "/api/story-sessions/by-story/the-last-cup",
            player,
          ).expect(200);

          const syncedSession = syncedResponse.body.data.session;

          expect(syncedSession.id).toBe(session.id);
          expect(syncedSession.stepCount).toBe(1);
          expect(syncedSession.revision).toBe(session.revision + 1);
          expect(syncedSession.history).toHaveLength(1);

          await new Promise<void>((resolve) => {
            setTimeout(resolve, 250);
          });

          expect(outsiderEvents).toBe(0);
        } finally {
          firstTab.disconnect();
          secondTab.disconnect();
          outsiderTab.disconnect();
        }
      },
      15_000,
    );

    it(
      "rejects unauthenticated sockets and untrusted origins",
      async () => {
        const player = await createTestUser();

        const anonymousSocket = makeStorySocket();
        const invalidOriginSocket = makeStorySocket(
          player,
          "https://untrusted.example",
        );

        try {
          const anonymousError = waitForSocketEvent(
            anonymousSocket,
            "connect_error",
          );
          const originError = waitForSocketEvent(
            invalidOriginSocket,
            "connect_error",
          );

          anonymousSocket.connect();
          invalidOriginSocket.connect();

          const [anonymousResult, originResult] = await Promise.all([
            anonymousError,
            originError,
          ]);

          expect(anonymousResult[0]).toMatchObject({
            message: "Authentication required",
          });
          expect(originResult[0]).toMatchObject({
            message: expect.stringMatching(
              /Origin not allowed|websocket error|Unexpected server response/,
            ),
          });
          expect(anonymousSocket.connected).toBe(false);
          expect(invalidOriginSocket.connected).toBe(false);
        } finally {
          anonymousSocket.disconnect();
          invalidOriginSocket.disconnect();
        }
      },
      15_000,
    );

    it("preserves completed journeys, validates matrices and paginates collection", async () => {
      const player = await createTestUser();
      const outsider = await createTestUser();

      const collectionPath = "/api/story-sessions/collection";

      // Collection harus kosong untuk pengguna baru.
      const initialCollection = await get(collectionPath, player).expect(200);

      expect(initialCollection.body.data.activeJourneys).toEqual([]);
      expect(initialCollection.body.data.completedJourneys).toEqual([]);
      expect(initialCollection.body.data.nextCursor).toBeNull();

      // Memulai interactive story.
      const started = await post("/api/story-sessions/start", player, {
        slug: "the-last-cup",
      }).expect(200);

      let session = started.body.data.session;

      const activeCollection = await get(collectionPath, player).expect(200);

      expect(activeCollection.body.data.activeJourneys).toHaveLength(1);
      expect(activeCollection.body.data.activeJourneys[0].sessionId).toBe(
        session.id,
      );

      const endingIds: number[] = [];
      const endingKeys = new Set<string>();

      // Membuat 13 perjalanan untuk menguji pagination.
      // Repository menggunakan page size sebanyak 12.
      for (let runIndex = 0; runIndex < 13; runIndex++) {
        expect(session.status).toBe("in_progress");
        expect(session.runNumber).toBe(runIndex + 1);

        const firstChoiceIndex = Math.floor(runIndex / 2) % 3;
        const firstChoice = session.choices[firstChoiceIndex];

        expect(firstChoice).toBeDefined();

        const firstResponse = await post(
          `/api/story-sessions/${session.id}/choose`,
          player,
          {
            choiceId: firstChoice.id,
            expectedRevision: session.revision,
          },
        ).expect(200);

        session = firstResponse.body.data.session;

        const secondChoice = session.choices[runIndex % 2];

        expect(secondChoice).toBeDefined();

        const endingResponse = await post(
          `/api/story-sessions/${session.id}/choose`,
          player,
          {
            choiceId: secondChoice.id,
            expectedRevision: session.revision,
          },
        ).expect(200);

        session = endingResponse.body.data.session;

        expect(session.status).toBe("completed");
        expect(session.currentNode.isEnding).toBe(true);
        expect(session.history).toHaveLength(2);
        expect(session.choices).toHaveLength(0);

        const collectionResponse = await get(collectionPath, player).expect(
          200,
        );

        const collection = collectionResponse.body.data;
        const latestJourney = collection.completedJourneys[0];

        expect(collection.activeJourneys).toHaveLength(0);
        expect(latestJourney.runNumber).toBe(runIndex + 1);
        expect(latestJourney.sessionId).toBe(session.id);
        expect(latestJourney.finalState).toEqual(session.state);

        endingIds.push(latestJourney.endingId);
        endingKeys.add(latestJourney.ending.nodeKey);

        // Mengambil kembali snapshot perjalanan yang sudah selesai.
        const detailResponse = await get(
          `${collectionPath}/${latestJourney.endingId}`,
          player,
        ).expect(200);

        const journey = detailResponse.body.data.journey;

        expect(journey.history).toHaveLength(2);
        expect(journey.matrixSummary.stepCount).toBe(2);
        expect(journey.matrixSummary.consistent).toBe(true);
        expect(journey.matrixSummary.historyMatches).toBe(true);
        expect(journey.matrixSummary.compositionMatches).toBe(true);

        const totalState = journey.finalState.reduce(
          (total: number, value: number) => total + value,
          0,
        );

        expect(totalState).toBeCloseTo(1, 5);

        // Restart untuk menguji perjalanan berikutnya.
        if (runIndex < 12) {
          const restarted = await post(
            `/api/story-sessions/${session.id}/restart`,
            player,
            {
              expectedRevision: session.revision,
            },
          ).expect(200);

          session = restarted.body.data.session;

          expect(session.stepCount).toBe(0);
          expect(session.state).toEqual([0.5, 0.3, 0.2]);
          expect(session.history).toHaveLength(0);
        }
      }

      // Seed The Last Cup mempunyai tiga jenis ending.
      expect(endingKeys.size).toBe(3);

      // Setiap perjalanan mempunyai identifier ending berbeda.
      expect(new Set(endingIds).size).toBe(13);

      // Halaman pertama berisi 12 perjalanan.
      const firstPageResponse = await get(collectionPath, player).expect(200);

      const firstPage = firstPageResponse.body.data;

      expect(firstPage.completedJourneys).toHaveLength(12);
      expect(firstPage.nextCursor).not.toBeNull();

      // Halaman kedua menyimpan perjalanan paling lama.
      const secondPageResponse = await get(
        `${collectionPath}?beforeId=${firstPage.nextCursor}`,
        player,
      ).expect(200);

      const secondPage = secondPageResponse.body.data;

      expect(secondPage.completedJourneys).toHaveLength(1);
      expect(secondPage.nextCursor).toBeNull();
      expect(secondPage.completedJourneys[0].endingId).toBe(endingIds[0]);
      expect(secondPage.completedJourneys[0].runNumber).toBe(1);

      // Riwayat perjalanan pertama tetap utuh setelah 12 restart.
      const historicalJourneyResponse = await get(
        `${collectionPath}/${endingIds[0]}`,
        player,
      ).expect(200);

      const historicalJourney = historicalJourneyResponse.body.data.journey;

      expect(historicalJourney.runNumber).toBe(1);
      expect(historicalJourney.history).toHaveLength(2);
      expect(historicalJourney.matrixSummary.consistent).toBe(true);

      // Pengguna lain tidak boleh melihat koleksi milik player.
      const outsiderCollection = await get(collectionPath, outsider).expect(
        200,
      );

      expect(outsiderCollection.body.data.completedJourneys).toEqual([]);

      await get(`${collectionPath}/${endingIds[0]}`, outsider).expect(404);

      // Pengguna tanpa autentikasi.
      await get(collectionPath).expect(401);

      // Cursor dan identifier tidak valid.
      await get(`${collectionPath}?beforeId=invalid`, player).expect(400);

      await get(`${collectionPath}/invalid`, player).expect(400);
    }, 30_000);
  },
);
