#!/usr/bin/env bash
# Baut das Plugin und legt dist/StreamInfo_<Version>/ sowie das passende ZIP an.
set -euo pipefail
cd "$(dirname "$0")"

VERSION=$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' Jellyfin.Plugin.StreamInfo/Jellyfin.Plugin.StreamInfo.csproj)
ABI=$(sed -n 's:.*Include="Jellyfin.Controller" Version="\([0-9.]*\)".*:\1.0:p' Jellyfin.Plugin.StreamInfo/Jellyfin.Plugin.StreamInfo.csproj)
NAME="StreamInfo_${VERSION}"
OUT="dist/${NAME}"

rm -rf dist
mkdir -p "$OUT"
dotnet build Jellyfin.Plugin.StreamInfo -c Release --nologo
cp Jellyfin.Plugin.StreamInfo/bin/Release/net10.0/Jellyfin.Plugin.StreamInfo.dll "$OUT/"

cat > "$OUT/meta.json" <<JSON
{
  "category": "General",
  "guid": "7b0f2a52-3c4e-4d0b-9a57-2f6a1c8e9d41",
  "name": "StreamInfo",
  "description": "Zeigt im Dashboard, was jede laufende Wiedergabe wirklich macht.",
  "overview": "Live-Ansicht zu Direct Play, Remux und Transkodierung",
  "owner": "sensitron",
  "targetAbi": "${ABI}",
  "version": "${VERSION}",
  "status": "Active",
  "autoUpdate": false,
  "assemblies": ["Jellyfin.Plugin.StreamInfo.dll"]
}
JSON

(cd dist && python3 -I -c 'import shutil,sys; shutil.make_archive(sys.argv[1], "zip", ".", sys.argv[1])' "$NAME")
echo "Fertig: ${OUT} und ${OUT}.zip (targetAbi ${ABI})"
