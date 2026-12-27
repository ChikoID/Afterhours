import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import request from "supertest";

import type { Pool, ResultSetHeader, RowDataPacket } from "mysql2/promise";

interface TestUser {
  id: number;
  cookie: string;
  tokenHash: string;
}

const ENABLED = process.env.RUN_PHASE05_INTEGRATION === "1";
const TEST_DATABASE = "afterhours_test";

describe.skipIf(!ENABLED)("Interactive story sessions — Integration Testing", () => {
  let pool: Pool | undefined;
  let httpServer: ReturnType<typeof createServer>;
  let origin: string;

  let owner: TestUser;
  let reader: TestUser;

  let databaseVerified = false;
  const createdUserIds: number[] = [];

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

    origin = env.CLIENT_ORIGIN;
    httpServer = createServer(app);

    await new Promise<void>((resolve, reject) => {
      httpServer.once("error", reject);
      httpServer.listen(0, "127.0.0.1", () => {
        httpServer.off("error", reject);
        resolve();
      });
    });

    const address = httpServer.address() as AddressInfo;
    void address;

    owner = await createTestUser();
    reader = await createTestUser();
  }, 15000);

  afterAll(async () => {
    if (pool && databaseVerified) {
      for (const id of createdUserIds) {
        await pool.execute("DELETE FROM sessions WHERE user_id = ?", [id]);
        await pool.execute("DELETE FROM users WHERE id = ?", [id]);
      }
    }

    if (httpServer) {
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    }

    await pool?.end();
  }, 15000);

  it(
    "creates one session and rejects concurrent stale choices",
    async () => {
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

      await post(
        `/api/story-sessions/${session.id}/choose`,
        reader,
        {
          choiceId,
          expectedRevision: 0,
        },
      ).expect(404);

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

      await post(
        `/api/story-sessions/${session.id}/choose`,
        owner,
        {
          choiceId,
          expectedRevision: 1,
        },
      ).expect(404);
    },
  );

  it(
    "completes and restarts a story while preserving history",
    async () => {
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

      await post(
        `/api/story-sessions/${session.id}/choose`,
        reader,
        {
          choiceId: restarted.choices[0].id,
          expectedRevision: ending.revision,
        },
      ).expect(409);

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
    },
  );
});
