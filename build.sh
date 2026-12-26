#!/usr/bin/env bash
# Baut Plugin und ZIP nach dist/ und prüft die Prüfsumme in manifest.json.
# ./build.sh --update trägt die neue Prüfsumme ein (nach Änderungen am Plugin).
set -euo pipefail
cd "$(dirname "$0")"

rm -rf Jellyfin.Plugin.StreamInfo/bin Jellyfin.Plugin.StreamInfo/obj
dotnet build Jellyfin.Plugin.StreamInfo -c Release --nologo
python3 -I package.py "$@"
