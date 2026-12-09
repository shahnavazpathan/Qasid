#!/bin/sh
# Installs Qasid for the current user (no root needed): ~/.local/bin, app menu entry and icon.
# Remove it again with: sh install.sh --uninstall
set -e
cd "$(dirname "$0")"
BIN="$HOME/.local/bin"; APPS="$HOME/.local/share/applications"; ICONS="$HOME/.local/share/icons/hicolor/512x512/apps"
if [ "$1" = "--uninstall" ]; then
  rm -f "$BIN/qasid" "$APPS/qasid.desktop" "$ICONS/qasid.png"
  echo "Qasid removed."; exit 0
fi
mkdir -p "$BIN" "$APPS" "$ICONS"
install -m 755 qasid "$BIN/qasid"
sed "s#^Exec=qasid#Exec=$BIN/qasid#" qasid.desktop > "$APPS/qasid.desktop"
install -m 644 qasid.png "$ICONS/qasid.png"
command -v update-desktop-database >/dev/null 2>&1 && update-desktop-database "$APPS" 2>/dev/null || true
echo "Qasid installed. Open it from your app menu, or run: qasid"
