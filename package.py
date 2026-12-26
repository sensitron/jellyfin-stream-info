"""Erzeugt aus dem gebauten DLL dist/StreamInfo_<Version>/ und ein reproduzierbares ZIP.

meta.json und Prüfsumme richten sich nach dem Eintrag in manifest.json. Ohne --update wird die
dort eingetragene Prüfsumme geprüft, mit --update wird sie neu geschrieben.
"""
import hashlib
import json
import pathlib
import re
import shutil
import sys
import zipfile

root = pathlib.Path(__file__).resolve().parent
project = root / "Jellyfin.Plugin.StreamInfo"
csproj = (project / "Jellyfin.Plugin.StreamInfo.csproj").read_text(encoding="utf-8")
version = re.search(r"<Version>([\d.]+)</Version>", csproj).group(1)
abi = re.search(r'Include="Jellyfin.Controller" Version="([\d.]+)"', csproj).group(1) + ".0"

manifest_path = root / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
package = manifest[0]
entry = next((v for v in package["versions"] if v["version"] == version), None)
if entry is None:
    sys.exit(f"manifest.json hat keinen Eintrag für Version {version}")
name = f"{package['name']}_{version}"
if entry["targetAbi"] != abi or not entry["sourceUrl"].endswith(f"/{name}.zip"):
    sys.exit(f"manifest.json: targetAbi muss {abi} sein und sourceUrl auf {name}.zip enden")

out = root / "dist" / name
shutil.rmtree(root / "dist", ignore_errors=True)
out.mkdir(parents=True)
dll = "Jellyfin.Plugin.StreamInfo.dll"
shutil.copyfile(project / "bin" / "Release" / "net10.0" / dll, out / dll)
meta = {key: package[key] for key in ("category", "guid", "name", "description", "overview", "owner")}
meta.update(
    changelog=entry["changelog"], targetAbi=abi, timestamp=entry["timestamp"], version=version,
    status="Active", autoUpdate=True, assemblies=[dll],
)
(out / "meta.json").write_bytes((json.dumps(meta, indent=2) + "\n").encode())
shutil.copyfile(root / "LICENSE", out / "LICENSE")

# Dateien liegen an der Wurzel: Jellyfin entpackt nach plugins/<name>_<version>/.
# Unkomprimiert, damit die Prüfsumme nicht von der zlib des Rechners abhängt.
archive = root / "dist" / f"{name}.zip"
with zipfile.ZipFile(archive, "w") as z:
    for file in (dll, "meta.json", "LICENSE"):
        info = zipfile.ZipInfo(file, date_time=(1980, 1, 1, 0, 0, 0))
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        z.writestr(info, (out / file).read_bytes(), compress_type=zipfile.ZIP_STORED)

checksum = hashlib.md5(archive.read_bytes()).hexdigest()
if "--update" in sys.argv:
    entry["checksum"] = checksum
    manifest_path.write_bytes((json.dumps(manifest, indent=2, ensure_ascii=False) + "\n").encode())
elif entry["checksum"] != checksum:
    sys.exit(f"Prüfsumme passt nicht: manifest.json {entry['checksum']}, gebaut {checksum}")
print(f"Fertig: {out.relative_to(root)} und {archive.relative_to(root)} (MD5 {checksum}, targetAbi {abi})")
