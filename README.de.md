# Jellyfin Stream Info

[English](README.md) · **Deutsch**

Kleines Jellyfin-Plugin (gebaut und getestet mit **12.4**), das im Dashboard den Eintrag
**Stream Info** ergänzt. Je laufender Wiedergabe zeigt die Seite Gerät, Client, Benutzer, IP, Titel,
Position, Wiedergabemethode, Bitraten, Video und Audio (Quelle → Ziel), Untertitel,
Transkodiergründe und den Fortschritt von FFmpeg. Aktualisierung etwa alle 3 Sekunden. Die Seite ist
deutsch, wenn der Jellyfin-Web-Client auf Deutsch steht, sonst englisch.

Keine Einstellungen, keine eigenen Endpunkte, nichts wird gespeichert, keine externen Anfragen. Die
Seite liest mit der Anmeldung des Admins `/Sessions` und je Titel einmal die Item-Details.

## Installation über den Plugin-Katalog

1. Dashboard → **Plugins** → **Repositories verwalten** → Repository mit dieser URL hinzufügen:
   `https://raw.githubusercontent.com/sensitron/jellyfin-stream-info/main/manifest.json`
2. Zurück unter **Plugins** **StreamInfo** öffnen und installieren.
3. Jellyfin neu starten, Dashboard neu laden: links unter *Plugins* steht **Stream Info**.

Neuere Versionen aus diesem Repository installiert Jellyfins Plugin-Update-Aufgabe
(aktiv nach einem Neustart).

### Umstieg von der von Hand kopierten 1.0.0.0

Wie oben aus dem Katalog installieren, vorher nichts löschen. Nach der Installation gilt die alte
Version als *Superseded*; beim nächsten Neustart löscht Jellyfin den Ordner
`plugins/StreamInfo_1.0.0.0` und lädt `plugins/StreamInfo_1.0.1.0` (mit 12.4 getestet). Der alte
Ordner muss für den Benutzer, unter dem Jellyfin läuft, beschreibbar sein.

## Manuelle Installation

1. `StreamInfo_<Version>.zip` aus den Releases laden und **in einen Ordner**
   `plugins/StreamInfo_<Version>/` unter Jellyfins Datenordner entpacken (offizielles Docker-Image:
   `/config/plugins/`, auf Unraid also `<appdata>/plugins/`). Die Dateien liegen an der Wurzel des ZIP.
2. Ordner und Dateien müssen für den Benutzer, unter dem Jellyfin läuft, **beschreibbar** sein, denn
   Jellyfin schreibt in die `meta.json`. Sonst **startet Jellyfin gar nicht** (im Test nachgestellt).
   Zum Beispiel `chown -R --reference=<appdata>/plugins <appdata>/plugins/StreamInfo_<Version>`.
3. Jellyfin neu starten.

Deinstallation: Dashboard → Plugins → StreamInfo → *Deinstallieren*, oder den Ordner bei gestopptem
Jellyfin löschen.

## Was die Werte bedeuten

| Anzeige | Bedeutung |
|---|---|
| Direct Play | Die Datei geht unverändert an das Gerät. |
| Wird ermittelt … | Das Gerät meldet Direct Play, bestätigt ist das noch nicht (s. u.). |
| Remuxen | Bild und Ton werden kopiert, nur der Container wechselt. |
| Audio-Transkodierung | Bild wird kopiert, Ton neu kodiert. |
| Transkodierung | Das Bild wird neu kodiert. |
| Serververarbeitung | Gerät meldet „Transcode“, der Server hat (noch) keine FFmpeg-Daten. |
| Hardware | Prozessor oder Grafikeinheit **laut Server-Einstellung**, kein Messwert. |
| Fortschritt / Geschwindigkeit | Bis wohin FFmpeg gekommen ist; fps und Faktor zur Bildrate der Quelle. |

- **Warum „Wird ermittelt …“:** Meldet ein Gerät „Transcode“, während der Server gerade keinen
  FFmpeg-Auftrag hat (Start, Sprung, Spurwechsel), schreibt Jellyfin das auf „DirectPlay“ um und
  wiederholt es sekündlich, bis das Gerät erneut meldet. Die Seite zeigt *Direct Play* deshalb erst,
  wenn eine spätere Meldung des Geräts das bestätigt (meist nach rund 10 s), oder nach 30 s ohne jedes
  Zeichen von FFmpeg. Ein Wechsel von Tonspur, Untertitelspur oder Quelle oder eine
  Pause beim Abrufen (verdeckter Tab, Fehler) beginnt das neu. Meldet ein Gerät in diesem Zustand länger als 30 s nichts, kann die Anzeige
  trotzdem falsch sein.
- **Das Einbrennen von Untertiteln ist eine Folgerung, der Server meldet es nicht.** Bei einem
  Bild-Untertitel (PGS, VobSub, DVB) und neu kodiertem Video heißt es, er werde *wahrscheinlich*
  eingebrannt. Nennt der Server keinen Grund, der das Neukodieren allein erzwingt, steht dabei, dass
  Abschalten es vermeiden kann (es kann auch andere Ursachen haben). Sicher ist das nicht: Ein
  Client, der PGS selbst darstellt, braucht kein Einbrennen. Bei Text-Untertiteln erscheint ein
  Hinweis nur, wenn der Server den Untertitelcodec als Grund nennt; fehlt er, ist Einbrennen nicht
  ausgeschlossen.
- **Bitraten sind Nennwerte** (Durchschnitt der Datei, Zielvorgabe bzw. FFmpeg), **kein gemessener
  Durchsatz**.
- Den Dynamikumfang der Ausgabe meldet der Server nicht; er wird nur angezeigt, wenn die Quelle SDR
  ist. Ob beim Kopieren Dolby-Vision-Metadaten entfernt werden, ist ebenfalls nicht erkennbar.

## Jellyfin-Updates

Gebaut für 12.4 (`targetAbi 12.4.0.0`). Ältere Server laden das Plugin nicht und bekommen es im
Katalog nicht angeboten. Neuere Server laden es; mit einem neueren Server ist das nicht getestet,
Änderungen am Web-Client oder an `/Sessions` könnten die Seite brechen.

## Bauen und Veröffentlichen

.NET SDK 10.0.3xx (s. `global.json`), Python 3, für die Tests Node.

```bash
node --test tests/*.test.mjs
./build.sh            # baut dist/ und prüft das ZIP gegen die Prüfsumme in manifest.json
./build.sh --update   # nach Codeänderungen: trägt die neue Prüfsumme in manifest.json ein
```

Der Build ist reproduzierbar: derselbe Commit mit demselben SDK ergibt ein byte-identisches ZIP. Ein
Release ist ein Tag `v<major.minor.patch>` mit genau `dist/StreamInfo_<Version>.zip` als Anhang;
`manifest.json` auf `main` muss dessen MD5 enthalten (die prüft Jellyfin).

## Lizenz

[GPL-3.0-only](LICENSE). Feldauswahl und Wortlaut folgen dem Overlay *Wiedergabe-Informationen* von
[jellyfin-web](https://github.com/jellyfin/jellyfin-web) (GPL-2.0 oder neuer).
