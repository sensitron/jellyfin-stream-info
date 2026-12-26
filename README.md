# Jellyfin Stream Info

**English** · [Deutsch](README.de.md)

A small Jellyfin plugin (built and tested with **12.4**) that adds **Stream Info** to the dashboard.
For every active playback it shows device, client, user, IP, title, position, the playback method,
bitrates, video and audio (source → target), subtitles, transcoding reasons and FFmpeg progress.
It refreshes about every 3 seconds. The page is German if the Jellyfin web client is set to German,
and English otherwise.

No settings, no extra endpoints, nothing stored, no external requests. The page reads `/Sessions`
with the signed-in administrator's session, plus the item details once per title.

## Install from the plugin catalogue

1. Dashboard → **Plugins** → **Manage Repositories** → add a repository with this URL:
   `https://raw.githubusercontent.com/sensitron/jellyfin-stream-info/main/manifest.json`
2. Back in **Plugins**, open **StreamInfo** and install it.
3. Restart Jellyfin, reload the dashboard: **Stream Info** appears under *Plugins* in the sidebar.

Newer versions from this repository are installed by Jellyfin's plugin update task
(activated by a restart).

### Moving from the hand-copied 1.0.0.0

Install from the catalogue as above; do not delete anything first. After the install, the old
version is marked *Superseded*; on the next restart Jellyfin deletes the folder
`plugins/StreamInfo_1.0.0.0` and loads `plugins/StreamInfo_1.0.1.0` (tested on 12.4). The old
folder must be writable by the user Jellyfin runs as.

## Manual installation

1. Download `StreamInfo_<version>.zip` from the releases and unpack it **into a folder**
   `plugins/StreamInfo_<version>/` below Jellyfin's data folder (official Docker image:
   `/config/plugins/`; on Unraid that is `<appdata>/plugins/`). The files are at the root of the zip.
2. Folder and files must be **writable** by the user Jellyfin runs as, because Jellyfin writes to
   `meta.json`. If they are not, **Jellyfin does not start at all** (reproduced in testing), e.g.
   `chown -R --reference=<appdata>/plugins <appdata>/plugins/StreamInfo_<version>`.
3. Restart Jellyfin.

Uninstall: Dashboard → Plugins → StreamInfo → *Uninstall*, or delete the folder while Jellyfin is stopped.

## What the values mean

| Shown | Meaning |
|---|---|
| Direct Play | The file goes to the device unchanged. |
| Determining … | The device reports direct play, but it is not confirmed yet (see below). |
| Remuxing | Video and audio are copied, only the container changes. |
| Audio transcoding | Video is copied, audio is re-encoded. |
| Transcoding | The video is re-encoded. |
| Server processing | The device reports "Transcode" but the server has no FFmpeg data (yet). |
| Hardware | CPU or GPU **according to the server setting**, not a load measurement. |
| Progress / speed | How far FFmpeg has got; fps and factor of the source frame rate. |

- **Why "Determining …":** if a device reports "Transcode" at a moment when the server has no FFmpeg
  job (start, seek, track change), Jellyfin rewrites that to "DirectPlay" and repeats it every second
  until the device reports again. The page therefore shows *Direct Play* only after a later report
  from the device confirms it (typically about 10 s), or after 30 s without any sign of FFmpeg. A change of audio track, subtitle track or media
  source, or a pause in the page's polling (hidden tab, failed requests), starts this over.
  A device that stays silent for more than 30 s in that state can still be shown wrongly.
- **Subtitle burn-in is inferred, never reported.** With an image subtitle (PGS, VobSub, DVB) and a
  re-encoded video the page says it is *probably* burned in. If no reported reason forces the video
  transcode by itself, it adds that turning subtitles off may avoid it (there can be other causes).
  It is not certain: a client that renders PGS itself does not need burn-in. For text
  subtitles a hint appears only if the server names the subtitle codec as a reason; no hint does not
  prove that nothing is burned in.
- **Bitrates are nominal** (file average, target setting or FFmpeg), **not measured throughput**.
- The server does not report the dynamic range of the output; it is only shown when the source is SDR.
  Whether copying drops Dolby Vision metadata is not reported either.

## Jellyfin updates

The plugin is built for 12.4 (`targetAbi 12.4.0.0`). Older servers do not load it and are not
offered it in the catalogue. Newer servers load it; that has not been tested with a newer server,
and changes to the web client or `/Sessions` could break the page.

## Build and release

.NET SDK 10.0.3xx (see `global.json`), Python 3, Node for the tests.

```bash
node --test tests/*.test.mjs
./build.sh            # builds dist/ and verifies the zip against the checksum in manifest.json
./build.sh --update   # after code changes: writes the new checksum into manifest.json
```

The build is reproducible: the same commit and SDK produce a byte-identical zip. A release is a tag
`v<major.minor.patch>` with exactly `dist/StreamInfo_<version>.zip` attached; `manifest.json` on
`main` must hold its MD5 (which is what Jellyfin checks).

## Licence

[GPL-3.0-only](LICENSE). Field selection and wording follow the *Playback Info* overlay of
[jellyfin-web](https://github.com/jellyfin/jellyfin-web) (GPL-2.0 or later).
