#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js bulunamadı. Lütfen Node.js kurun."
  exit 1
fi

node "$PROJECT_DIR/scripts/launch-desktop.mjs"
