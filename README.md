# Jellyfin Stream-Info

Kleines Jellyfin-Plugin (entwickelt und getestet mit **12.4**): Im Dashboard erscheint links unter
*Plugins* der Eintrag **Stream-Info**. Die Seite zeigt je laufender Wiedergabe Gerät, Client,
Benutzer, IP, Titel, Position, die Methode, Bitraten, Video und Audio (Quelle → Ziel), Untertitel,
Transkodiergründe und den Fortschritt von FFmpeg. Aktualisierung etwa alle 3 Sekunden.

Das Plugin hat keine Einstellungen, keine eigenen Endpunkte und speichert nichts. Die Seite liest
mit der Anmeldung des Admins `/Sessions` und je Titel einmal die Item-Details (Dateigröße,
Gesamtbitrate). Wortlaut und Feldauswahl folgen dem Overlay *Wiedergabe-Informationen* des Players.

## Was die Werte bedeuten – und was nicht

| Anzeige | Bedeutung |
|---|---|
| Direct Play | Die Datei geht unverändert an das Gerät. Es gilt die Bitrate der Datei. |
| Remuxen | Bild und Ton werden kopiert, nur der Container wechselt. |
| Audio-Transkodierung | Bild wird kopiert, Ton neu kodiert. |
| Transkodierung | Das Bild wird neu kodiert. |
| Serververarbeitung | Gerät meldet „Transcode“, der Server hat (noch) keine FFmpeg-Daten. |
| Hardware | „Prozessor“ oder „Grafikeinheit (…)“ **laut Server-Einstellung**, kein Messwert der Auslastung. |
| Fortschritt / Geschwindigkeit | Bis wohin FFmpeg die Datei verarbeitet hat; fps und Faktor zur Bildrate der Quelle. Hervorgehoben, wenn langsamer als die Quelle und weniger als 60 s Vorsprung. |
| Vorsprung | Abstand zwischen FFmpeg und Wiedergabeposition. |

- **Bitraten sind Nennwerte** (Durchschnitt der Datei, Zielvorgabe bzw. FFmpeg-Meldung), **kein
  gemessener Netzwerkdurchsatz**. Das Ziel kann höher sein als die Quelle (z. B. HEVC → H264).
- Die Methode beruht darauf, was das Gerät meldet. Jellyfin stuft „Transcode“ auf „DirectPlay“ um,
  wenn kein FFmpeg-Auftrag (mehr) existiert; dann steht hier „Direct Play“.
- Den Dynamikumfang der Ausgabe meldet der Server nicht. Er wird nur angezeigt, wenn die Quelle
  SDR ist. Ob beim Kopieren Dolby-Vision-Metadaten entfernt werden, ist ebenfalls nicht erkennbar.
- Werte aus dem Player (verlorene Bilder, Fenstergröße) kennt der Server nicht.
- Ruft ein Nicht-Admin `/Sessions` ab, setzt Jellyfin die Hardwareangabe seiner eigenen Sitzung
  intern auf „none“; bis zur nächsten FFmpeg-Meldung kann hier dann „Prozessor“ stehen
  (aus dem Quellcode abgeleitet, nicht nachgestellt).

## Bauen

Benötigt .NET SDK 10, Python 3 (für das ZIP) und für die Tests Node.

```bash
node --test
./build.sh        # dist/StreamInfo_1.0.0.0/ und dist/StreamInfo_1.0.0.0.zip
```

## Installation (Unraid, Image `jellyfin/jellyfin`)

Der appdata-Ordner des Containers ist als `/config` eingebunden, Plugins liegen unter
`/config/plugins/<Name>_<Version>/`.

1. Ordner `dist/StreamInfo_1.0.0.0` (mit `Jellyfin.Plugin.StreamInfo.dll` und `meta.json`) nach
   `<appdata>/plugins/` kopieren, z. B. `/mnt/user/appdata/jellyfin/plugins/StreamInfo_1.0.0.0/`.
   Den `appdata`-Pfad vorher in den Container-Einstellungen nachsehen. (Das linuxserver-Image nutzt
   eine andere Ordnerstruktur und ist nicht getestet.)
2. **Besitzer prüfen:** Ordner und Dateien müssen für den Benutzer, unter dem der Container läuft,
   **beschreibbar** sein, denn Jellyfin schreibt beim Start in die `meta.json`. Ist sie nicht
   beschreibbar, **startet Jellyfin gar nicht** (im Test nachgestellt). Am einfachsten denselben
   Besitzer wie bei den übrigen Ordnern unter `plugins/` setzen, z. B.
   `chown -R --reference=<appdata>/plugins <appdata>/plugins/StreamInfo_1.0.0.0`.
3. Container neu starten. Im Log steht `Loaded plugin: StreamInfo 1.0.0.0`.
4. Dashboard neu laden → *Plugins* → **Stream-Info**.

## Deinstallation

Container stoppen, `<appdata>/plugins/StreamInfo_1.0.0.0` löschen, Container starten.

## Jellyfin-Updates

Das Plugin ist gegen 12.4 gebaut (`targetAbi 12.4.0.0`).

- **Server neuer als targetAbi:** Jellyfin lädt das Plugin trotzdem. Geprüft ist das nur mit
  herabgesetztem `targetAbi` auf 12.4 und im Quellcode, nicht mit einem neueren Server. Passt die
  Schnittstelle dann nicht mehr, deaktiviert Jellyfin das Plugin; auch die Seite selbst kann durch
  Änderungen am Web-Client oder an `/Sessions` brechen.
- **Server älter als targetAbi:** Das Plugin wird nicht geladen (kein Menüeintrag).

Nach einem Versionssprung: Paketversion `Jellyfin.Controller` in der `.csproj` anheben (daraus
leitet `build.sh` das `targetAbi` ab), `<TargetFramework>` prüfen, neu bauen, neu installieren.
