const http = require("node:http");

const VERSION = process.env.APP_VERSION || "dev";
const PORT = process.env.PORT || 3000;

function handler(req, res) {
  if (req.url === "/health") {
    // Demo only: a version tagged "broken" fails its health check, to show the rollback.
    if (VERSION.includes("broken") && process.uptime() > 15) {
      res.writeHead(500, { "content-type": "application/json" });
      return res.end(JSON.stringify({ status: "unhealthy" }));
    }
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ status: "ok" }));
  }
  if (req.url === "/version") {
    res.writeHead(200, { "content-type": "application/json" });
    return res.end(JSON.stringify({ version: VERSION }));
  }
  res.writeHead(404, { "content-type": "application/json" });
  res.end(JSON.stringify({ error: "not found" }));
}

function createServer() {
  return http.createServer(handler);
}

if (require.main === module) {
  createServer().listen(PORT, () => console.log(`listening on ${PORT} (${VERSION})`));
}

module.exports = { createServer };
