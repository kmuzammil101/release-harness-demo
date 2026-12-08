const test = require("node:test");
const assert = require("node:assert");
const { createServer } = require("./server");

function get(server, path) {
  return fetch(`http://127.0.0.1:${server.address().port}${path}`);
}

test("health and version endpoints", async () => {
  const server = createServer().listen(0);
  try {
    const health = await get(server, "/health");
    assert.strictEqual(health.status, 200);
    assert.deepStrictEqual(await health.json(), { status: "ok" });

    const missing = await get(server, "/nope");
    assert.strictEqual(missing.status, 404);
  } finally {
    server.close();
  }
});
