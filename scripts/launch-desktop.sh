#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${SAATLI_MAARIF_PORT:-4173}"
URL="http://127.0.0.1:${PORT}/"

cd "$PROJECT_DIR"

if [ ! -d "$PROJECT_DIR/dist" ]; then
  echo "Derlenmiş sürüm bulunamadı, npm run build çalıştırılıyor..."
  npm run build
fi

# Start local preview server only if port is not already serving
if ! curl -fsS "$URL" >/dev/null 2>&1; then
  nohup npx vite preview --host 127.0.0.1 --port "$PORT" --strictPort >/tmp/saatli-maarif-server.log 2>&1 &
  SERVER_PID=$!
  for _ in $(seq 1 30); do
    if curl -fsS "$URL" >/dev/null 2>&1; then
      break
    fi
    sleep 0.2
  done
  trap 'kill "$SERVER_PID" 2>/dev/null || true' EXIT
fi

if command -v chromium >/dev/null 2>&1; then
  exec chromium --app="$URL" --window-size=980,960 --class=SaatliMaarifTakvimi
elif command -v google-chrome >/dev/null 2>&1; then
  exec google-chrome --app="$URL" --window-size=980,960 --class=SaatliMaarifTakvimi
elif command -v xdg-open >/dev/null 2>&1; then
  exec xdg-open "$URL"
else
  echo "Uygun tarayıcı bulunamadı. Lütfen şu adresi açın: $URL"
  exit 1
fi
