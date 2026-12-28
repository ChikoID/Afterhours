const { spawnSync } = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");

async function prepareTestDatabase() {
  const root = path.resolve(__dirname, "..");
  const serverDirectory = path.join(root, "server");
  const dotenvPath = path.join(serverDirectory, ".env");

  if (fs.existsSync(dotenvPath)) {
    require(path.join(serverDirectory, "node_modules", "dotenv")).config({
      path: dotenvPath,
    });
  }

  const mysql = require(
    path.join(serverDirectory, "node_modules", "mysql2", "promise"),
  );

  const host = process.env.DB_HOST || "127.0.0.1";
  const port = Number(process.env.DB_PORT || "3306");
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD || "";

  if (!user) {
    throw new Error("DB_USER belum dikonfigurasi.");
  }

  const admin = await mysql.createConnection({
    host,
    port,
    user,
    password,
    multipleStatements: true,
  });

  await admin.query("DROP DATABASE IF EXISTS afterhours_test");
  await admin.query(
    "CREATE DATABASE afterhours_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
  );
  await admin.end();

  const test = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database: "afterhours_test",
    multipleStatements: true,
  });

  const databaseDirectory = path.join(root, "database");
  let schema = fs.readFileSync(
    path.join(databaseDirectory, "schema.sql"),
    "utf8",
  );
  schema = schema.replace(
    /^CREATE DATABASE IF NOT EXISTS afterhours[\s\S]*?^USE afterhours;\s*/m,
    "",
  );

  await test.query(schema);

  for (let number = 6; number <= 11; number++) {
    const padded = String(number).padStart(3, "0");
    const migration = fs
      .readdirSync(path.join(databaseDirectory, "migrations"))
      .find((file) => file.startsWith(padded + "_"));

    if (!migration) continue;

    await test.query(
      fs.readFileSync(
        path.join(databaseDirectory, "migrations", migration),
        "utf8",
      ),
    );
  }

  const seedFiles = [
    "001_users_sessions.sql",
    "002_stories.sql",
    "003_story_reports.sql",
    "004_lantern_publishing.sql",
    "005_memories_and_support.sql",
    "006_heartbreak_cafe.sql",
    "007_story_sessions.sql",
    "008_midnight_square_topics.sql",
    "009_square_perspectives.sql",
    "010_square_threads.sql",
    "011_room_decorations.sql",
  ];

  for (const seedFile of seedFiles) {
    const seedPath = path.join(databaseDirectory, "seeds", seedFile);
    if (!fs.existsSync(seedPath)) continue;

    await test.query(
      fs
        .readFileSync(seedPath, "utf8")
        .replace(/USE afterhours;/g, "USE afterhours_test;"),
    );
  }

  await test.end();
}

const suites = {
  integration: {
    test: "lantern-interactions.integration.test.ts",
  },
  "story-sessions": {
    test: "story-session.integration.test.ts",
    env: "RUN_PHASE05_INTEGRATION",
  },
  "midnight-square": {
    test: "midnight-square.integration.test.ts",
    env: "RUN_PHASE06_INTEGRATION",
  },
  "personal-room": {
    test: "personal-room.integration.test.ts",
    env: "RUN_PHASE07_INTEGRATION",
  },
};

const suiteName = process.argv[2];
const suite = suites[suiteName];

if (!suite) {
  console.error(
    "Usage: node scripts/run-server-integration.cjs " +
      "<integration|story-sessions|midnight-square|personal-room>",
  );
  process.exit(1);
}

prepareTestDatabase()
  .then(() => {
    const root = path.resolve(__dirname, "..");
    const serverDirectory = path.join(root, "server");
    const vitestCli = path.join(
      serverDirectory,
      "node_modules",
      "vitest",
      "vitest.mjs",
    );

    const environment = {
      ...process.env,
      DB_NAME: "afterhours_test",
    };

    if (suite.env) {
      environment[suite.env] = "1";
    }

    const result = spawnSync(
      process.execPath,
      [vitestCli, "run", path.join("tests", suite.test)],
      {
        cwd: serverDirectory,
        env: environment,
        stdio: "inherit",
      },
    );

    process.exit(result.status ?? 1);
  })
  .catch((error) => {
    console.error(
      "Gagal menyiapkan database integration:",
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  });
