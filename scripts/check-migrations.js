#!/usr/bin/env node
// CI gate for database migrations.
// Rules:
//  1. Files are named NNN_description.sql, numbered with no gaps or duplicates.
//  2. Destructive statements (DROP, TRUNCATE, DELETE without WHERE, column drops)
//     are blocked unless the file contains "-- approved-destructive: <reason>".
//  3. Index creation on Postgres must use CONCURRENTLY so it does not lock the table.
const fs = require("node:fs");
const path = require("node:path");

const dir = path.join(__dirname, "..", "migrations");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const errors = [];

files.forEach((file, i) => {
  const expected = String(i + 1).padStart(3, "0");
  if (!new RegExp(`^${expected}_[a-z0-9_]+\\.sql$`).test(file)) {
    errors.push(`${file}: expected name starting with ${expected}_ (no gaps, lowercase snake_case)`);
  }

  const sql = fs.readFileSync(path.join(dir, file), "utf8");
  const code = sql.replace(/--.*$/gm, "");
  const approved = /--\s*approved-destructive:\s*\S+/i.test(sql);

  const destructive = [
    /\bDROP\s+(TABLE|COLUMN|INDEX|SCHEMA)\b/i,
    /\bTRUNCATE\b/i,
    /\bDELETE\s+FROM\s+\w+\s*;/i,
    /\bALTER\s+TABLE\s+\w+\s+DROP\b/i,
  ];
  if (!approved && destructive.some((re) => re.test(code))) {
    errors.push(`${file}: destructive statement without "-- approved-destructive: <reason>"`);
  }

  if (/\bCREATE\s+(UNIQUE\s+)?INDEX\b(?!\s+CONCURRENTLY)/i.test(code)) {
    errors.push(`${file}: CREATE INDEX must use CONCURRENTLY`);
  }
});

if (errors.length) {
  console.error("Migration check failed:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log(`Migration check passed (${files.length} files).`);
