#!/usr/bin/env bash
# Smoke test used as a release gate. Usage: smoke-test.sh <base-url> <expected-version>
set -euo pipefail

BASE_URL="${1:?base url required}"
EXPECTED_VERSION="${2:-}"

echo "Smoke testing $BASE_URL"

for attempt in 1 2 3 4 5; do
  if curl -fsS --max-time 5 "$BASE_URL/health" | grep -q '"status":"ok"'; then
    echo "health ok"
    break
  fi
  if [ "$attempt" -eq 5 ]; then
    echo "FAIL: /health did not return ok after 5 attempts" >&2
    exit 1
  fi
  sleep 2
done

if [ -n "$EXPECTED_VERSION" ]; then
  actual=$(curl -fsS --max-time 5 "$BASE_URL/version" | sed -n 's/.*"version":"\([^"]*\)".*/\1/p')
  if [ "$actual" != "$EXPECTED_VERSION" ]; then
    echo "FAIL: expected version $EXPECTED_VERSION but got '$actual'" >&2
    exit 1
  fi
  echo "version ok ($actual)"
fi

echo "smoke test passed"
