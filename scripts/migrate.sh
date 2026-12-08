#!/usr/bin/env bash
# Apply pending migrations to an environment. Usage: migrate.sh <environment>
# Stub: swap the echo for your migration tool (psql loop, node-pg-migrate, Flyway, etc).
# Migrations are expand-only here. Destructive "contract" steps ship in a later
# release, after the old app version is gone, and need an explicit approval marker.
set -euo pipefail

ENVIRONMENT="${1:?environment required}"
echo "Applying migrations to $ENVIRONMENT"
for f in migrations/*.sql; do
  echo "  apply $f"
  # psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f "$f"
done
