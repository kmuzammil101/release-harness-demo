# Release Harness Demo

Small Node service with a gated release pipeline. This file tells Claude how this repo works.

## Commands
- `npm test` runs unit tests
- `npm run check:migrations` runs the migration safety gate
- `bash scripts/smoke-test.sh <url> [version]` smoke tests a running deployment

## Release rules
- Releases ship by pushing a `vX.Y.Z` tag. Pipeline: verify, staging, canary (10%), promote (100%, human approval).
- Every stage ends in a smoke test that must pass before the next stage starts.
- A failed canary or promote triggers the rollback job automatically.
- Never deploy to production by hand and never edit `.github/workflows/release.yml` without a human reviewing it.

## Database rules
- Migrations are expand/contract. Ship additive changes first, destructive ones in a later release.
- Index creation must use `CONCURRENTLY`.
- Destructive SQL needs `-- approved-destructive: <reason>` and a human reviewer.
- Rollback never reverts a migration. The previous app version must work with the new schema.

## How Claude should work here
- Treat AI output as a hypothesis. Run the tests and the migration check before claiming something works.
- Cite file and line when reporting a problem.
- Never print or commit secrets. Do not touch `.env` files.
- Leave approvals and merges to humans.
