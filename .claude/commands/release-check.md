---
description: Pre-release readiness check for the current branch
---

Run a release readiness check for the changes on this branch compared with main.

1. Run `npm test` and `npm run check:migrations` and report the results.
2. Use the `release_history` and `migration_status` tools to see what is live and what migrations exist.
3. Read the diff against main. Flag anything that touches migrations, the release workflow, permissions, or secrets.
4. For each new migration, say whether the previous app version still works with it (expand/contract rule in CLAUDE.md).
5. Finish with a short verdict: ready, ready with notes, or not ready. Give file and line for every concern.

Do not deploy, tag, or push anything.
