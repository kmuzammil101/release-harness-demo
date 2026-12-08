---
description: Draft a rollback plan for a release before it goes out
argument-hint: <version>
---

Write a rollback plan for release $ARGUMENTS.

- Use `release_history` to find the last good version.
- List the migrations included in this release and confirm each is expand-only.
- State the exact trigger that should start a rollback (failed smoke test, error rate, human call).
- Describe how the pipeline rolls back (`rollback` job in release.yml) and how to confirm it worked.
- Note anything that cannot be rolled back automatically and who decides.

Output a short checklist a human can follow. Do not run any deploy or rollback script yourself.
