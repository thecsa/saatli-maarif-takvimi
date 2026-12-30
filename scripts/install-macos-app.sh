#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$HOME/Applications/Saatli Maarif Takvimi.app"
CONTENTS_DIR="$APP_DIR/Contents"
MACOS_DIR="$CONTENTS_DIR/MacOS"

mkdir -p "$MACOS_DIR"
chmod +x "$PROJECT_DIR/scripts/launch-macos.command"

cat > "$CONTENTS_DIR/Info.plist" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleName</key>
  <string>Saatli Maarif Takvimi</string>
  <key>CFBundleDisplayName</key>
  <string>Saatli Maarif Takvimi</string>
  <key>CFBundleIdentifier</key>
  <string>local.saatli-maarif-takvimi</string>
  <key>CFBundleVersion</key>
  <string>1.0.0</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleExecutable</key>
  <string>launch</string>
</dict>
</plist>
EOF

cat > "$MACOS_DIR/launch" <<EOF
#!/usr/bin/env bash
exec "$PROJECT_DIR/scripts/launch-macos.command"
EOF
chmod +x "$MACOS_DIR/launch"

echo "macOS uygulama kısayolu oluşturuldu: $APP_DIR"
