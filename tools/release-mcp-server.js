#!/usr/bin/env node
// Minimal MCP server (stdio, JSON-RPC 2.0, no dependencies).
// Gives Claude two read-only tools for release work:
//   release_history  - recent deploys from .deploy/history.log
//   migration_status - the migration files and what the CI gate says about them
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.join(__dirname, "..");

const TOOLS = [
  {
    name: "release_history",
    description: "Return the most recent deploys (environment, version, traffic percent).",
    inputSchema: {
      type: "object",
      properties: { limit: { type: "number", description: "How many entries (default 10)" } },
    },
  },
  {
    name: "migration_status",
    description: "List migration files and run the migration safety check.",
    inputSchema: { type: "object", properties: {} },
  },
];

function callTool(name, args) {
  if (name === "release_history") {
    const file = path.join(root, ".deploy", "history.log");
    if (!fs.existsSync(file)) return "No deploys recorded yet.";
    const lines = fs.readFileSync(file, "utf8").trim().split("\n");
    return lines.slice(-(args.limit || 10)).join("\n");
  }
  if (name === "migration_status") {
    const files = fs.readdirSync(path.join(root, "migrations")).filter((f) => f.endsWith(".sql")).sort();
    const check = spawnSync("node", [path.join(root, "scripts", "check-migrations.js")], { encoding: "utf8" });
    return `${files.join("\n")}\n\n${(check.stdout + check.stderr).trim()}`;
  }
  throw new Error(`unknown tool: ${name}`);
}

function respond(id, result, error) {
  const msg = { jsonrpc: "2.0", id };
  if (error) msg.error = { code: -32000, message: error };
  else msg.result = result;
  process.stdout.write(JSON.stringify(msg) + "\n");
}

let buffer = "";
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let nl;
  while ((nl = buffer.indexOf("\n")) >= 0) {
    const line = buffer.slice(0, nl).trim();
    buffer = buffer.slice(nl + 1);
    if (!line) continue;
    const req = JSON.parse(line);
    if (req.id === undefined) continue; // notification, no reply

    try {
      if (req.method === "initialize") {
        respond(req.id, {
          protocolVersion: req.params?.protocolVersion || "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "release-tools", version: "1.0.0" },
        });
      } else if (req.method === "tools/list") {
        respond(req.id, { tools: TOOLS });
      } else if (req.method === "tools/call") {
        const text = callTool(req.params.name, req.params.arguments || {});
        respond(req.id, { content: [{ type: "text", text }] });
      } else {
        respond(req.id, null, `method not supported: ${req.method}`);
      }
    } catch (e) {
      respond(req.id, null, e.message);
    }
  }
});
