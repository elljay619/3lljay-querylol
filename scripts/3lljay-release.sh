#!/bin/bash
# Publishes the current main of 3lljay's QueryLoL as the next version:
# tags 3lljay-vX.Y.(N+1) and pushes it; the "3lljay release" workflow builds
# and publishes it, and installed apps offer the update.
# Usage: ./scripts/3lljay-release.sh
set -e
cd "$(dirname "$0")/.."

[ "$(git branch --show-current)" = "main" ] || { echo "Must be on main"; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "Commit your changes first"; exit 1; }
git fetch origin --tags -q
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || git push origin main

LAST=$(git tag -l '3lljay-v*' --sort=-v:refname | head -1)
if [ -z "$LAST" ]; then
  # First release: from the upstream version in package.json, X.Y.(Z*100 + 1)
  V=$(node -p "require('./package.json').version")
else
  V=${LAST#3lljay-v}
fi
X=${V%%.*}; R=${V#*.}; Y=${R%%.*}; Z=${R#*.}
if [ -z "$LAST" ]; then N=$((Z * 100 + 1)); else N=$((Z + 1)); fi
TAG="3lljay-v$X.$Y.$N"

git tag "$TAG"
git push origin "$TAG"
echo "Pushed $TAG — follow the build at https://github.com/elljay619/3lljay-querylol/actions"
