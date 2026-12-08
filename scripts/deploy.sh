#!/usr/bin/env bash
# Deploy a version to an environment at a given traffic percentage.
# Usage: deploy.sh <environment> <version> <traffic-percent>
#
# This is the one place real infrastructure calls go (ECS, Lambda alias weights,
# Kubernetes, CDK deploy, and so on). It is a stub here so the pipeline logic
# can be shown end to end without cloud credentials.
set -euo pipefail

ENVIRONMENT="${1:?environment required}"
VERSION="${2:?version required}"
PERCENT="${3:?traffic percent required}"

echo "Deploying $VERSION to $ENVIRONMENT at ${PERCENT}% traffic"
# Example for a Lambda alias with weighted routing:
# aws lambda update-alias --function-name "$FN" --name live \
#   --routing-config "AdditionalVersionWeights={\"$VERSION\"=0.$PERCENT}"

mkdir -p .deploy
echo "$(date -u +%FT%TZ) $ENVIRONMENT $VERSION ${PERCENT}%" >> .deploy/history.log
