#!/usr/bin/env bash
set -euo pipefail

# Finder double-clicks do not always include Homebrew/local Node.js paths.
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_DIR"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js bulunamadı. Lütfen https://nodejs.org adresinden veya 'brew install node' ile kurun."
  read -r -p "Kapatmak için Enter tuşuna basın..." _
  exit 1
fi

node "$PROJECT_DIR/scripts/launch-desktop.mjs"
