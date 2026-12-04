#!/usr/bin/env bash
set -euo pipefail
REPO="$(cd "$(dirname "$0")/.." && pwd)"
for dir in board chess battle rules triggers objectives roster progression abilities equipment campaign economy politics rng; do
  echo "export const MODULE_STUB = true;" > "${REPO}/packages/game-core/src/${dir}/index.ts"
done
echo "Stubs created."
