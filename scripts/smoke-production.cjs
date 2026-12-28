const assert = require("node:assert/strict");

const BASE_URL = (
  process.env.SMOKE_BASE_URL ||
  "http://localhost:3001"
).replace(/\/+$/, "");

let passed = 0;
let failed = 0;

async function request(path, options = {}) {
  return fetch(`${BASE_URL}${path}`, {
    ...options,
    signal: AbortSignal.timeout(10000),
  });
}

async function test(name, callback) {
  try {
    await callback();

    passed++;
    console.log(`[PASS] ${name}`);
  } catch (error) {
    failed++;
    console.error(`[FAIL] ${name}`);
    console.error(`       ${error.message}`);
  }
}

async function run() {
  console.log("\nAFTERHOURS — Production Smoke Test\n");

  await test("Database and API health", async () => {
    const response = await request("/api/health");

    assert.equal(response.status, 200);

    const data = await response.json();

    assert.equal(data.success, true);
  });

  await test("Landing page", async () => {
    const response = await request("/", {
      headers: { Accept: "text/html" },
    });

    assert.equal(response.status, 200);

    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
  });

  await test("React Router fallback", async () => {
    const response = await request("/world", {
      headers: { Accept: "text/html" },
    });

    assert.equal(response.status, 200);

    const html = await response.text();

    assert.match(html, /id=["']root["']/);
  });

  await test("Production JavaScript asset", async () => {
    const response = await request("/");
    const html = await response.text();

    const script = html.match(/<script\b[^>]*\bsrc=["']([^"']+)["']/i);

    assert.ok(script, "JavaScript asset not found");

    const assetUrl = new URL(script[1], BASE_URL);

    assert.equal(assetUrl.origin, BASE_URL);

    const asset = await request(assetUrl.pathname + assetUrl.search);

    assert.equal(asset.status, 200);

    assert.match(asset.headers.get("content-type") ?? "", /javascript/);
  });

  await test("Unknown API returns JSON 404", async () => {
    const response = await request("/api/__smoke_missing__", {
      headers: { Accept: "text/html" },
    });

    assert.equal(response.status, 404);

    assert.match(
      response.headers.get("content-type") ?? "",
      /application\/json/,
    );
  });

  await test("Missing asset returns 404", async () => {
    const response = await request("/assets/__smoke_missing__.png");

    assert.equal(response.status, 404);
  });

  await test("Protected API rejects anonymous user", async () => {
    const response = await request("/api/auth/me");

    assert.equal(response.status, 401);
  });

  await test("Untrusted origin is rejected", async () => {
    const response = await request("/api/auth/login", {
      method: "POST",
      headers: {
        Origin: "https://untrusted.example",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({}),
    });

    assert.equal(response.status, 403);
  });

  await test("API security headers", async () => {
    const response = await request("/api/health");

    assert.equal(response.headers.get("x-content-type-options"), "nosniff");

    assert.equal(response.headers.get("x-frame-options"), "DENY");

    assert.equal(response.headers.get("cache-control"), "no-store");

    assert.equal(response.headers.get("x-powered-by"), null);
  });

  await test("Socket.IO handshake", async () => {
    const response = await request("/socket.io/?EIO=4&transport=polling", {
      headers: {
        Origin: BASE_URL,
      },
    });

    assert.equal(response.status, 200);

    const packet = await response.text();

    assert.ok(packet.startsWith("0"));

    const handshake = JSON.parse(packet.slice(1));

    assert.ok(handshake.sid);
  });

  console.log("\n================================");
  console.log(`Total  : ${passed + failed}`);
  console.log(`Passed : ${passed}`);
  console.log(`Failed : ${failed}`);
  console.log("================================\n");

  process.exitCode = failed > 0 ? 1 : 0;
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
