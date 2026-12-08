# Release Harness Demo

A small demo of two things I use on real teams, packaged so it can be shown end to end:

1. **A gated release pipeline** (GitHub Actions): verify, staging, canary at 10%, human-approved promote to 100%, with an automatic rollback job.
2. **A Claude Code harness**: shared CLAUDE.md, scoped permissions, slash commands, a custom MCP server, and AI PR review that comments only.

This repo is a demo. `scripts/deploy.sh` and `scripts/migrate.sh` are stubs where real infrastructure calls go (Lambda aliases, ECS, Kubernetes, CDK).

## Pipeline (`.github/workflows/release.yml`)
Push a tag such as `v1.4.0`:

| Stage | What happens | Gate |
|---|---|---|
| verify | unit tests, migration safety check | must pass |
| staging | expand-only migrations, deploy, smoke test | smoke test |
| canary | 10% of production, smoke test, 10 minute bake, smoke test again | smoke test |
| promote | 100% of production | human approval (environment reviewers) + smoke test |
| rollback | runs if canary or promote fails: redeploy previous tag, smoke test it | verifies version |

## Migration rules (`scripts/check-migrations.js`)
Expand/contract. Destructive SQL is blocked unless marked `-- approved-destructive: <reason>`. Indexes must be `CONCURRENTLY`. Rollback never reverts a migration; the previous app version must work on the new schema.

## Claude harness
- `CLAUDE.md`: release and database rules Claude must follow
- `.claude/settings.json`: allow-list for safe commands, deny for deploy, rollback, push and `.env`
- `.claude/commands/release-check.md`: `/release-check` readiness review
- `.claude/commands/rollback-plan.md`: `/rollback-plan v1.4.0`
- `.mcp.json` + `tools/release-mcp-server.js`: MCP tools `release_history`, `migration_status`
- `.github/workflows/ai-pr-review.yml`: Claude reviews PRs and comments; humans approve

## Try it
```
npm test
npm run check:migrations
```
In Claude Code, run `/release-check` or `/rollback-plan v1.4.0`.

## GitHub setup
Create environments `staging`, `production-canary`, `production` (add required reviewers on `production`). Add variables `STAGING_URL`, `PRODUCTION_URL` and secret `ANTHROPIC_API_KEY`.
