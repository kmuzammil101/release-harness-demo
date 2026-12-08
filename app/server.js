const http = require("node:http");

const VERSION = process.env.APP_VERSION || "dev";
const PORT = process.env.PORT || 3000;

function handler(req, res) {
  if (req.url === "/health") {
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
