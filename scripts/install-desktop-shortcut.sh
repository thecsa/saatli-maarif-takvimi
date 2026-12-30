#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DESKTOP_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
TARGET="$DESKTOP_DIR/saatli-maarif-takvimi.desktop"

mkdir -p "$DESKTOP_DIR"
chmod +x "$PROJECT_DIR/scripts/launch-desktop.sh"

cat > "$TARGET" <<EOF
[Desktop Entry]
Type=Application
Name=Saatli Maarif Takvimi
GenericName=Günlük Duvar Takvimi
Comment=İzmir için nostaljik, önlü arkalı dijital Saatli Maarif Takvimi
Exec=$PROJECT_DIR/scripts/launch-desktop.sh
Icon=$PROJECT_DIR/public/icon.svg
Terminal=false
Categories=Utility;Clock;
StartupWMClass=SaatliMaarifTakvimi
EOF

echo "Masaüstü kısayolu oluşturuldu: $TARGET"
