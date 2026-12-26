// Reine Logik der Seite. Die Fixtures haben die Form der 12.4-DTOs (SessionInfoDto,
// TranscodingInfo, MediaStream); Namen und Adressen sind erfunden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    REASON_KEYS, STRINGS, activeSessions, audioCodecText, buildCard, burnIn, formatBitrate, formatDuration, formatSize,
    hardwareText, languageName, playMethod, progress, reasonTexts, settleSession, settleSessions, subtitleText, titleText, uiLanguage, videoRangeText
} from '../Jellyfin.Plugin.StreamInfo/Web/streamInfo.js';
import { readFileSync } from 'node:fs';

const video = (extra = {}) => ({
    Type: 'Video', Index: 0, Codec: 'hevc', Width: 3840, Height: 2160, BitRate: 64200000, Profile: 'Main 10', Level: 153,
    BitDepth: 10, PixelFormat: 'yuv420p10le', VideoRange: 'HDR', VideoRangeType: 'DOVIWithHDR10', DvProfile: 8,
    VideoDoViTitle: 'Dolby Vision Profile 8.1 (HDR10)', AverageFrameRate: 23.976025, ReferenceFrameRate: 23.976025,
    ColorSpace: 'bt2020nc', ColorPrimaries: 'bt2020', ColorTransfer: 'smpte2084', ...extra
});
const audio = (index, extra = {}) => ({
    Type: 'Audio', Index: index, Codec: 'eac3', Channels: 6, BitRate: 768000, SampleRate: 48000, Language: 'ger', ...extra
});
const session = (extra = {}) => ({
    Id: 's1', DeviceName: 'Testgerät', Client: 'Testclient', ApplicationVersion: '1.2', UserName: 'alice',
    RemoteEndPoint: '203.0.113.7',
    NowPlayingItem: {
        Id: 'i1', Name: 'Beispielfilm', Type: 'Movie', MediaType: 'Video', RunTimeTicks: 72000000000,
        MediaStreams: [video(), audio(1), audio(2, { Language: 'eng', Codec: 'truehd', Channels: 8, IsDefault: true }),
            { Type: 'Subtitle', Index: 3, Codec: 'PGSSUB', Language: 'ger' }]
    },
    PlayState: { PositionTicks: 6000000000, IsPaused: false, PlayMethod: 'Transcode', AudioStreamIndex: 1, SubtitleStreamIndex: -1 },
    ...extra
});
const transcoding = (extra = {}) => ({
    VideoCodec: 'h264', AudioCodec: 'aac', IsVideoDirect: false, IsAudioDirect: false, Width: 1920, Height: 1080,
    AudioChannels: 2, Bitrate: 8000000, Framerate: 60, CompletionPercentage: 25, HardwareAccelerationType: 'qsv',
    TranscodeReasons: ['VideoCodecNotSupported', 'ContainerBitrateExceedsLimit'], ...extra
});
const rows = (card) => Object.fromEntries([...card.essentials, ...card.groups.flatMap((g) => g.rows), ...card.details]
    .map((r) => [r.label, r.value]));

test('Methode aus PlayMethod und TranscodingInfo', () => {
    const kind = (PlayMethod, info, hasVideo = true) => playMethod({ PlayState: { PlayMethod }, TranscodingInfo: info }, hasVideo, 'de').label;
    assert.equal(kind('DirectPlay'), 'Direct Play');
    assert.equal(kind('DirectPlay', transcoding()), 'Direct Play');
    assert.equal(kind('Transcode', transcoding()), 'Transkodierung');
    assert.equal(kind('Transcode', transcoding({ IsAudioDirect: true })), 'Transkodierung');
    assert.equal(kind('Transcode', transcoding({ IsVideoDirect: true })), 'Audio-Transkodierung');
    assert.equal(kind('Transcode', transcoding({ IsVideoDirect: true, IsAudioDirect: true })), 'Remuxen');
    assert.equal(kind('DirectStream'), 'Remuxen');
    assert.equal(kind('Transcode'), 'Serververarbeitung');
    assert.equal(kind(undefined), 'Unbekannt');
    // Musik: IsVideoDirect ist ohne Videospur immer false.
    assert.equal(kind('Transcode', transcoding(), false), 'Audio-Transkodierung');
    assert.equal(kind('Transcode', transcoding({ IsAudioDirect: true }), false), 'Remuxen');
});

test('alle TranscodeReason-Werte sind deutsch, Unbekanntes bleibt roh', () => {
    assert.equal(REASON_KEYS.length, 28);
    assert.deepEqual(reasonTexts(['DirectPlayError', 'NeuerGrund'], 'de'), [STRINGS.de.DirectPlayError, 'NeuerGrund']);
    assert.deepEqual(reasonTexts('AudioIsExternal, VideoLevelNotSupported', 'de'), [STRINGS.de.AudioIsExternal, STRINGS.de.VideoLevelNotSupported]);
    assert.deepEqual(reasonTexts(undefined), []);
});

test('Hardware', () => {
    assert.equal(hardwareText('none', 'de'), 'Prozessor');
    assert.equal(hardwareText(undefined, 'de'), 'Prozessor');
    assert.equal(hardwareText('qsv', 'de'), 'Grafikeinheit (Intel Quick Sync)');
    assert.equal(hardwareText('vaapi', 'de'), 'Grafikeinheit (VA-API)');
    assert.equal(hardwareText('nvenc', 'de'), 'Grafikeinheit (NVIDIA NVENC)');
    assert.equal(hardwareText('neu', 'de'), 'Grafikeinheit (neu)');
});

test('Formatierung', () => {
    assert.equal(formatBitrate(67700000, 'de'), '67,7 Mbps');
    assert.equal(formatBitrate(768000), '768 Kbps');
    assert.equal(formatBitrate(0), '');
    assert.equal(formatBitrate(undefined), '');
    assert.equal(formatSize(83.1 * 1024 ** 3, 'de'), '83,1 GiB');
    assert.equal(formatDuration(3725), '1:02:05');
    assert.equal(formatDuration(65), '1:05');
    assert.equal(formatDuration(NaN), '');
});

test('Dynamikumfang', () => {
    assert.equal(videoRangeText(video()), 'Dolby Vision Profile 8.1 (HDR10)');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'DOVIWithEL', DvProfile: 7 }), 'de'), 'Dolby Vision Profil 7');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'HDR10' })), 'HDR10');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'HDR10Plus' })), 'HDR10+');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'Unknown', VideoRange: 'Unknown' })), '');
});

test('Karte: Hardware-Transkodierung einer Dolby-Vision-Quelle (nur Fixture)', () => {
    const item = { MediaSources: [{ Id: 'i1', Container: 'mkv', Size: 83.1 * 1024 ** 3, Bitrate: 69000000, MediaStreams: session().NowPlayingItem.MediaStreams }] };
    const card = buildCard(session({ TranscodingInfo: transcoding() }), item, 'de');
    const r = rows(card);
    assert.equal(card.badge.label, 'Transkodierung');
    assert.equal(r.Video, 'HEVC 3840×2160 Dolby Vision Profile 8.1 (HDR10) → H264 1920×1080');
    assert.equal(r.Audio, 'Deutsch: EAC3 6 Ch → AAC 2 Ch');
    assert.equal(r.Zielcodecs, 'H264, AAC, 2 Ch, 8,0 Mbps');
    assert.equal(r.Bitrate, 'Datei 69,0 Mbps, Video 64,2 Mbps → Ziel 8,0 Mbps');
    assert.equal(r.Hardware, 'Grafikeinheit (Intel Quick Sync)');
    assert.equal(r['Fortschritt / Geschwindigkeit'], '25,0% / 60 fps (2,50x)');
    assert.equal(r.Vorsprung, '20:00 vor der Wiedergabe');
    assert.equal(r.Container, 'mkv, 83,1 GiB, 69,0 Mbps');
    assert.equal(r['Video Attribute'], '64,2 Mbps, 23,98 fps');
    assert.equal(r['Audio Attribute'], '768 Kbps');
    assert.equal(r['Video Profil'], 'Main 10, Lv 153');
    assert.equal(r['Video Farben'], 'bt2020nc(m), bt2020(p), smpte2084(t)');
    assert.equal(r.Untertitel, undefined);
});

test('Karte: gewählte Tonspur und Untertitel', () => {
    const s = session();
    s.PlayState = { ...s.PlayState, PlayMethod: 'DirectPlay', AudioStreamIndex: 2, SubtitleStreamIndex: 3 };
    const r = rows(buildCard(s, undefined, 'de'));
    assert.equal(r.Audio, 'Englisch: TRUEHD 8 Ch');
    assert.equal(r.Untertitel, 'Deutsch, PGSSUB');
    // Ohne Item-Abruf keine Gesamtbitrate der Datei.
    assert.equal(r.Bitrate, 'Video 64,2 Mbps (gilt unverändert für die Wiedergabe)');
});

test('Karte: Remux mit Dolby Vision weist auf mögliches Entfernen hin (nur Fixture)', () => {
    const card = buildCard(session({ TranscodingInfo: transcoding({ IsVideoDirect: true, IsAudioDirect: true, Framerate: 900 }) }), undefined, 'de');
    assert.equal(card.badge.label, 'Remuxen');
    assert.match(card.note, /Dolby-Vision/);
    assert.equal(rows(card).Hardware, undefined);
    assert.equal(rows(card).Fortschritt, '25,0%');
    assert.equal(rows(card).Zielcodecs, 'H264 (direct), AAC (direct), 2 Ch');
});

test('Warnung bei zu langsamer Transkodierung, nicht bei großem Vorsprung', () => {
    const slow = progress(transcoding({ Framerate: 12, CompletionPercentage: 9 }), video(), 'video', 600, 7200);
    assert.equal(slow.slow, true);
    const ahead = progress(transcoding({ Framerate: 12, CompletionPercentage: 50 }), video(), 'video', 600, 7200);
    assert.equal(ahead.slow, false);
    assert.equal(progress(transcoding({ CompletionPercentage: 180 }), video(), 'video', 600, 7200).lead, null);
});

test('fehlende Felder erzeugen nirgends undefined, NaN oder null', () => {
    const bare = { Id: 'x', NowPlayingItem: { Id: 'y' }, PlayState: {} };
    const variants = [bare, { ...bare, TranscodingInfo: {} },
        session({ TranscodingInfo: { IsVideoDirect: false, IsAudioDirect: false, TranscodeReasons: [] } }),
        { ...bare, NowPlayingItem: { Id: 'y', Type: 'Episode', MediaStreams: [{ Type: 'Video' }, { Type: 'Audio' }] } }];
    for (const v of variants) {
        const card = buildCard(v);
        const { key, ...shown } = card;
        assert.doesNotMatch(JSON.stringify(shown), /undefined|NaN|null/);
        for (const r of [...card.essentials, ...card.details, ...card.groups.flatMap((g) => g.rows)]) assert.ok(r.value);
    }
});

test('Episodentitel und Filterung', () => {
    assert.equal(titleText({ Type: 'Episode', SeriesName: 'Serie', ParentIndexNumber: 1, IndexNumber: 2, Name: 'Folge' }), 'Serie · S01E02 · Folge');
    assert.equal(titleText({ Type: 'Movie', Name: 'Film', ProductionYear: 2020 }), 'Film (2020)');
    assert.equal(activeSessions([{ Id: 'a' }, { Id: 'b', NowPlayingItem: {} }, null]).length, 1);
    assert.deepEqual(activeSessions(undefined), []);
});

test('Musik ohne Videospur: Audio-Transkodierung ohne Video- und Hardwarezeile (nur Fixture)', () => {
    const card = buildCard(session({
        NowPlayingItem: { Id: 'm', Name: 'Titel', Type: 'Audio', MediaType: 'Audio', MediaStreams: [audio(0, { Codec: 'flac' })] },
        PlayState: { PlayMethod: 'Transcode', AudioStreamIndex: 0 },
        TranscodingInfo: { AudioCodec: 'aac', IsVideoDirect: false, IsAudioDirect: false, Bitrate: 320000, AudioChannels: 2, TranscodeReasons: [] }
    }), undefined, 'de');
    assert.equal(card.badge.label, 'Audio-Transkodierung');
    assert.equal(rows(card).Video, undefined);
    assert.equal(rows(card).Hardware, undefined);
    assert.equal(rows(card).Audio, 'Deutsch: FLAC 6 Ch → AAC 2 Ch');
});

test('beide Sprachtabellen haben dieselben Schlüssel und Platzhalter', () => {
    assert.deepEqual(Object.keys(STRINGS.en).sort(), Object.keys(STRINGS.de).sort());
    const holes = (text) => (text.match(/\{\w+\}/g) || []).sort();
    for (const [key, value] of Object.entries(STRINGS.de)) {
        assert.ok(value && STRINGS.en[key], key);
        assert.deepEqual(holes(STRINGS.en[key]), holes(value), key);
    }
    for (const key of REASON_KEYS) assert.ok(STRINGS.en[key], key);
});

test('jeder data-i18n-Schlüssel der Seite existiert', () => {
    const html = readFileSync(new URL('../Jellyfin.Plugin.StreamInfo/Web/streamInfo.html', import.meta.url), 'utf8');
    const keys = [...html.matchAll(/data-i18n="(\w+)"/g)].map((m) => m[1]);
    assert.ok(keys.length >= 4);
    for (const key of keys) assert.ok(STRINGS.de[key], key);
});

test('Sprache folgt <html lang> des Web-Clients', () => {
    for (const c of ['de', 'de-de', 'de-CH', 'de_AT']) assert.equal(uiLanguage(c), 'de', c);
    for (const c of ['en-us', 'fr', 'gsw', 'deu-x', '', null, undefined]) assert.equal(uiLanguage(c), 'en', String(c));
});

test('englische Karte enthält keinen deutschen Text', () => {
    const s = session({ DeviceName: 'Device', TranscodingInfo: transcoding({ TranscodeReasons: [...REASON_KEYS] }) });
    s.PlayState.SubtitleStreamIndex = 3;
    const card = buildCard(s, undefined, 'en');
    const r = rows(card);
    assert.equal(card.badge.label, 'Transcoding');
    assert.equal(r.Audio, 'German: EAC3 6 Ch → AAC 2 Ch');
    assert.equal(r.Subtitles, 'German, PGSSUB');
    assert.equal(r.Hardware, 'GPU (Intel Quick Sync)');
    assert.equal(r['Progress / speed'], '25.0% / 60 fps (2.50x)');
    assert.equal(r.Lead, '20:00 ahead of playback');
    const { key, ...shown } = card;
    assert.doesNotMatch(JSON.stringify(shown), /[äöüßÄÖÜ]|Datei|Ziel|Gründe|Wiedergabe/);
    assert.equal(languageName('fre', 'en'), 'French');
    assert.equal(languageName('fre', 'de'), 'Französisch');
    assert.equal(formatBitrate(2500000), '2.5 Mbps');
});

test('Audio-Profil wird nicht wiederholt', () => {
    const text = (Codec, Profile) => audioCodecText({ Codec, Profile });
    assert.equal(text('dts', 'DTS'), 'DTS');
    assert.equal(text('dts', 'DTS-HD MA'), 'DTS-HD MA');
    assert.equal(text('dts', 'DTS-HD MA + DTS:X'), 'DTS-HD MA + DTS:X');
    assert.equal(text('aac', 'LC'), 'AAC LC');
    assert.equal(text('eac3', 'Dolby Digital Plus + Dolby Atmos'), 'EAC3 Dolby Digital Plus + Dolby Atmos');
    assert.equal(text('ac3', undefined), 'AC3');
});

test('Untertitel: Forced und extern', () => {
    const sub = { Codec: 'PGSSUB', Language: 'ger', IsForced: true };
    assert.equal(subtitleText(sub, 'de'), 'Deutsch, PGSSUB (Forced)');
    assert.equal(subtitleText({ ...sub, IsExternal: true }, 'de'), 'Deutsch, PGSSUB (Forced, extern)');
    assert.equal(subtitleText({ Codec: 'subrip', IsExternal: true }, 'en'), 'Unknown language, SUBRIP (external)');
});

test('Einbrennen wird nur als Folgerung und nur beim Neukodieren genannt', () => {
    const image = { IsTextSubtitleStream: false };
    const text = { IsTextSubtitleStream: true };
    const reason = ['SubtitleCodecNotSupported'];
    assert.equal(burnIn(image, reason, 'video'), 'noteBurnLikelyAdvice');
    assert.equal(burnIn(image, [], 'video'), 'noteBurnLikelyAdvice');
    assert.equal(burnIn(text, reason, 'video'), 'noteBurnPossible');
    assert.equal(burnIn(text, [], 'video'), null);
    assert.equal(burnIn({}, [], 'video'), null);
    for (const kind of ['direct', 'remux', 'audio', 'pending', 'unknown']) assert.equal(burnIn(image, reason, kind), null);
    assert.equal(burnIn(undefined, reason, 'video'), null);
});

test('Direct Play erst nach Bestätigung durch eine spätere Meldung', () => {
    const memory = new Map();
    const at = (ms, checkIn, extra = {}, method = 'DirectPlay') => playMethod(settleSession(memory,
        session({ PlayState: { PlayMethod: method }, LastPlaybackCheckIn: checkIn, ...extra }), ms), true).kind;
    assert.equal(at(0, 'a'), 'determining');
    assert.equal(at(3000, 'b'), 'determining'); // zweite Meldung direkt danach zählt nicht
    assert.equal(at(6000, 'b'), 'determining');
    assert.equal(at(12000, 'c'), 'direct');
    assert.equal(at(15000, 'c'), 'direct');
});

test('ohne weitere Meldung gilt Direct Play nach 30 Sekunden', () => {
    const memory = new Map();
    const at = (ms) => playMethod(settleSession(memory, session({ PlayState: { PlayMethod: 'DirectPlay' }, LastPlaybackCheckIn: 'a' }), ms), true).kind;
    for (let ms = 0; ms < 30000; ms += 3000) assert.equal(at(ms), 'determining', String(ms));
    assert.equal(at(30000), 'direct');
});

test('umgeschriebene Meldung: laufender FFmpeg zählt, Lücken werden überbrückt', () => {
    const memory = new Map();
    const at = (ms, info) => settleSession(memory,
        session({ PlayState: { PlayMethod: 'DirectPlay' }, LastPlaybackCheckIn: 'a', TranscodingInfo: info }), ms);
    const kind = (ms, info) => playMethod(at(ms, info), true).kind;
    assert.equal(kind(0, undefined), 'determining');
    assert.equal(kind(1000, transcoding({ Framerate: null, CompletionPercentage: null })), 'determining'); // Job startet
    assert.equal(kind(3000, transcoding()), 'video');
    assert.equal(kind(6000, undefined), 'video'); // gerade gelöscht, letzter Stand
    assert.equal(kind(9000, undefined), 'determining');
    assert.equal(kind(15000, undefined), 'determining');
    assert.equal(kind(18000, transcoding()), 'video');
    assert.equal(at(19000, undefined).TranscodingInfo.VideoCodec, 'h264');
});

test('nach einer Transkodierung muss Direct Play neu bestätigt werden', () => {
    const memory = new Map();
    const at = (ms, checkIn, method, info) => playMethod(settleSession(memory,
        session({ PlayState: { PlayMethod: method }, LastPlaybackCheckIn: checkIn, TranscodingInfo: info }), ms), true).kind;
    at(0, 'a', 'DirectPlay');
    assert.equal(at(6000, 'b', 'DirectPlay'), 'direct');
    assert.equal(at(9000, 'c', 'Transcode', transcoding()), 'video');
    assert.equal(at(15000, 'd', 'DirectPlay'), 'determining');
    assert.equal(at(21000, 'e', 'DirectPlay'), 'direct');
});

test('Karte im unbestätigten Zustand behauptet nichts', () => {
    const card = buildCard(session({ PlayState: { PlayMethod: 'Determining', AudioStreamIndex: 1 } }), undefined, 'de');
    assert.equal(card.badge.label, 'Wird ermittelt …');
    assert.ok(!rows(card).Video.includes('→'));
    assert.ok(!rows(card).Bitrate?.includes('unverändert'));
});

test('Audioprofile wie vom echten Server', () => {
    const text = (Codec, Profile) => audioCodecText({ Codec, Profile });
    assert.equal(text('dts', 'DTS'), 'DTS');
    assert.equal(text('dts', 'DTS-HD MA'), 'DTS-HD MA');
    assert.equal(text('truehd', 'Dolby TrueHD + Dolby Atmos'), 'Dolby TrueHD + Dolby Atmos');
    assert.equal(text('eac3', 'Dolby Digital Plus + Dolby Atmos'), 'EAC3 Dolby Digital Plus + Dolby Atmos');
    const row = (extra) => rows(buildCard(session({ NowPlayingItem: { Id: 'i1', Type: 'Movie', MediaType: 'Video',
        MediaStreams: [video(), audio(1, extra)] } }))).Audio;
    assert.match(row({ Codec: 'dts', Profile: 'DTS-HD MA' }), /German: DTS-HD MA 6 Ch$/);
    assert.match(row({ Codec: 'truehd', Profile: 'Dolby TrueHD + Dolby Atmos', Channels: 8 }), /German: Dolby TrueHD \+ Dolby Atmos 8 Ch$/);
    assert.match(row({ Channels: 8, ChannelLayout: '7.1' }), /German: EAC3 8 Ch$/);
});

test('Dolby Vision Profil 7.6 mit Enhancement Layer', () => {
    const stream = video({ VideoRangeType: 'DOVIWithEL', DvProfile: 7, VideoDoViTitle: 'Dolby Vision Profile 7.6 (HDR10)' });
    assert.equal(videoRangeText(stream), 'Dolby Vision Profile 7.6 (HDR10)');
});

test('Android TV: PGS ohne Untertitel-Grund gilt als wahrscheinlich eingebrannt', () => {
    const card = buildCard(session({
        PlayState: { PlayMethod: 'Transcode', AudioStreamIndex: 1, SubtitleStreamIndex: 3 },
        NowPlayingItem: { Id: 'i1', Type: 'Movie', MediaType: 'Video', MediaStreams: [video(), audio(1, { Codec: 'truehd' }),
            { Type: 'Subtitle', Index: 3, Codec: 'PGSSUB', Language: 'ger', IsTextSubtitleStream: false }] },
        TranscodingInfo: transcoding({ TranscodeReasons: ['AudioCodecNotSupported', 'ContainerBitrateExceedsLimit'] })
    }), undefined, 'de');
    assert.equal(card.note, STRINGS.de.noteBurnLikelyAdvice);
});

test('Remux: DV 8.1 mit HDR10+, EAC3 kopiert, SRT, nur VideoRangeTypeNotSupported', () => {
    const card = buildCard(session({
        PlayState: { PlayMethod: 'Transcode', AudioStreamIndex: 1, SubtitleStreamIndex: 3 },
        NowPlayingItem: { Id: 'i1', Type: 'Movie', MediaType: 'Video', MediaStreams: [
            video({ VideoRangeType: 'DOVIWithHDR10Plus' }), audio(1),
            { Type: 'Subtitle', Index: 3, Codec: 'SUBRIP', Language: 'ger', IsTextSubtitleStream: true }] },
        TranscodingInfo: transcoding({ VideoCodec: 'hevc', AudioCodec: 'eac3', IsVideoDirect: true, IsAudioDirect: true,
            AudioChannels: 6, TranscodeReasons: ['VideoRangeTypeNotSupported'] })
    }), undefined, 'de');
    assert.equal(card.badge.label, 'Remuxen');
    assert.ok(!card.note.includes('eingebrannt'));
    assert.match(rows(card).Video, /kopiert$/);
});

test('Android TV: ohne Untertitel wird das Video kopiert, kein Hinweis', () => {
    const card = buildCard(session({
        PlayState: { PlayMethod: 'Transcode', AudioStreamIndex: 1, SubtitleStreamIndex: -1 },
        TranscodingInfo: transcoding({ VideoCodec: 'hevc', IsVideoDirect: true,
            TranscodeReasons: ['AudioCodecNotSupported', 'ContainerBitrateExceedsLimit'] })
    }), undefined, 'de');
    assert.equal(card.badge.label, 'Audio-Transkodierung');
    assert.equal(card.note, STRINGS.de.noteDolbyVision);
});

const direct = (extra = {}, checkIn = 'a') => session({ LastPlaybackCheckIn: checkIn,
    PlayState: { PlayMethod: 'DirectPlay', MediaSourceId: 'm1', AudioStreamIndex: 1, SubtitleStreamIndex: -1, ...extra } });
// Abrufe alle 3 s bis einschließlich "until"; Ergebnis des letzten.
const poll = (memory, from, until, make) => {
    let kind;
    for (let t = from; t <= until; t += 3000) kind = playMethod(settleSessions(memory, [make(t)], t)[0], true).kind;
    return kind;
};

test('Spur- oder Quellenwechsel beginnt wieder bei "Wird ermittelt"', () => {
    for (const change of [{ AudioStreamIndex: 2 }, { SubtitleStreamIndex: 3 }, { MediaSourceId: 'm2' }]) {
        const memory = new Map();
        assert.equal(poll(memory, 0, 30000, () => direct()), 'direct');
        assert.equal(poll(memory, 33000, 33000, () => direct(change)), 'determining');
    }
});

test('gemerkte FFmpeg-Daten gelten nicht über einen Spurwechsel hinweg', () => {
    const memory = new Map();
    const running = direct();
    running.TranscodingInfo = transcoding();
    assert.equal(poll(memory, 0, 0, () => running), 'video');
    assert.equal(poll(memory, 3000, 3000, () => direct({ AudioStreamIndex: 2 })), 'determining');
});

test('beendete Wiedergabe wird vergessen, ein Neustart beginnt neu', () => {
    const memory = new Map();
    assert.equal(poll(memory, 0, 30000, () => direct()), 'direct');
    settleSessions(memory, [], 33000);
    assert.equal(memory.size, 0);
    assert.equal(poll(memory, 36000, 36000, () => direct()), 'determining');
});

test('Zeit ohne Abrufe zählt nicht, auch ein bestätigter Stand verfällt', () => {
    const memory = new Map();
    assert.equal(poll(memory, 0, 0, () => direct()), 'determining');
    assert.equal(poll(memory, 60000, 60000, () => direct({}, 'b')), 'determining');
    assert.equal(poll(memory, 63000, 87000, () => direct({}, 'b')), 'determining');
    assert.equal(poll(memory, 90000, 90000, () => direct({}, 'b')), 'direct');
    assert.equal(poll(memory, 120000, 120000, () => direct({}, 'b')), 'determining');
});

test('Einbrenn-Hinweis ohne Rat, wenn ein Videogrund das Neukodieren erklärt', () => {
    const image = { IsTextSubtitleStream: false };
    for (const reason of ['VideoCodecNotSupported', 'VideoRangeTypeNotSupported', 'VideoProfileNotSupported', 'VideoLevelNotSupported',
        'VideoBitDepthNotSupported', 'VideoResolutionNotSupported', 'RefFramesNotSupported', 'InterlacedVideoNotSupported']) {
        assert.equal(burnIn(image, ['AudioCodecNotSupported', reason], 'video'), 'noteBurnLikely', reason);
    }
    assert.equal(burnIn(image, 'AudioCodecNotSupported, ContainerBitrateExceedsLimit', 'video'), 'noteBurnLikelyAdvice');
    assert.doesNotMatch(STRINGS.de.noteBurnLikely, /Ohne/);
    assert.doesNotMatch(STRINGS.en.noteBurnLikely, /off/);
});
