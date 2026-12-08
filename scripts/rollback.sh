#!/usr/bin/env bash
# Roll an environment back to the last known good version.
# Usage: rollback.sh <environment> <last-good-version>
#
# Database rule: migrations follow expand/contract, so the previous app version
# always works against the current schema. Rollback never reverts a migration.
set -euo pipefail

ENVIRONMENT="${1:?environment required}"
GOOD_VERSION="${2:?last good version required}"

echo "Rolling back $ENVIRONMENT to $GOOD_VERSION (100% traffic)"
bash "$(dirname "$0")/deploy.sh" "$ENVIRONMENT" "$GOOD_VERSION" 100
echo "rollback complete"
