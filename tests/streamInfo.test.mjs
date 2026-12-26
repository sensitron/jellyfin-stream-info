// Reine Logik der Seite. Die Fixtures haben die Form der 12.4-DTOs (SessionInfoDto,
// TranscodingInfo, MediaStream); Namen und Adressen sind erfunden.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    REASONS, activeSessions, buildCard, formatBitrate, formatDuration, formatSize, hardwareText,
    playMethod, progress, reasonTexts, titleText, videoRangeText
} from '../Jellyfin.Plugin.StreamInfo/Web/streamInfo.js';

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
    const kind = (PlayMethod, info, hasVideo = true) => playMethod({ PlayState: { PlayMethod }, TranscodingInfo: info }, hasVideo).label;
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
    assert.equal(Object.keys(REASONS).length, 28);
    assert.deepEqual(reasonTexts(['DirectPlayError', 'NeuerGrund']), [REASONS.DirectPlayError, 'NeuerGrund']);
    assert.deepEqual(reasonTexts('AudioIsExternal, VideoLevelNotSupported'), [REASONS.AudioIsExternal, REASONS.VideoLevelNotSupported]);
    assert.deepEqual(reasonTexts(undefined), []);
});

test('Hardware', () => {
    assert.equal(hardwareText('none'), 'Prozessor');
    assert.equal(hardwareText(undefined), 'Prozessor');
    assert.equal(hardwareText('qsv'), 'Grafikeinheit (Intel Quick Sync)');
    assert.equal(hardwareText('vaapi'), 'Grafikeinheit (VA-API)');
    assert.equal(hardwareText('nvenc'), 'Grafikeinheit (NVIDIA NVENC)');
    assert.equal(hardwareText('neu'), 'Grafikeinheit (neu)');
});

test('Formatierung', () => {
    assert.equal(formatBitrate(67700000), '67.7 Mbps');
    assert.equal(formatBitrate(768000), '768 Kbps');
    assert.equal(formatBitrate(0), '');
    assert.equal(formatBitrate(undefined), '');
    assert.equal(formatSize(83.1 * 1024 ** 3), '83.1 GiB');
    assert.equal(formatDuration(3725), '1:02:05');
    assert.equal(formatDuration(65), '1:05');
    assert.equal(formatDuration(NaN), '');
});

test('Dynamikumfang', () => {
    assert.equal(videoRangeText(video()), 'Dolby Vision Profile 8.1 (HDR10)');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'DOVIWithEL', DvProfile: 7 })), 'Dolby Vision Profil 7');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'HDR10' })), 'HDR10');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'HDR10Plus' })), 'HDR10+');
    assert.equal(videoRangeText(video({ VideoDoViTitle: undefined, VideoRangeType: 'Unknown', VideoRange: 'Unknown' })), '');
});

test('Karte: Hardware-Transkodierung einer Dolby-Vision-Quelle (nur Fixture)', () => {
    const item = { MediaSources: [{ Id: 'i1', Container: 'mkv', Size: 83.1 * 1024 ** 3, Bitrate: 69000000, MediaStreams: session().NowPlayingItem.MediaStreams }] };
    const card = buildCard(session({ TranscodingInfo: transcoding() }), item);
    const r = rows(card);
    assert.equal(card.badge.label, 'Transkodierung');
    assert.equal(r.Video, 'HEVC 3840×2160 Dolby Vision Profile 8.1 (HDR10) → H264 1920×1080');
    assert.equal(r.Audio, 'Deutsch: EAC3 6 Ch → AAC 2 Ch');
    assert.equal(r.Zielcodecs, 'H264, AAC, 2 Ch, 8.0 Mbps');
    assert.equal(r.Bitrate, 'Datei 69.0 Mbps, Video 64.2 Mbps → Ziel 8.0 Mbps');
    assert.equal(r.Hardware, 'Grafikeinheit (Intel Quick Sync)');
    assert.equal(r['Fortschritt / Geschwindigkeit'], '25.0% / 60 fps (2.50x)');
    assert.equal(r.Vorsprung, '20:00 vor der Wiedergabe');
    assert.equal(r.Container, 'mkv, 83.1 GiB, 69.0 Mbps');
    assert.equal(r['Video Attribute'], '64.2 Mbps, 23.98 fps');
    assert.equal(r['Audio Attribute'], '768 Kbps');
    assert.equal(r['Video Profil'], 'Main 10, Lv 153');
    assert.equal(r['Video Farben'], 'bt2020nc(m), bt2020(p), smpte2084(t)');
    assert.equal(r.Untertitel, undefined);
});

test('Karte: gewählte Tonspur und Untertitel', () => {
    const s = session();
    s.PlayState = { ...s.PlayState, PlayMethod: 'DirectPlay', AudioStreamIndex: 2, SubtitleStreamIndex: 3 };
    const r = rows(buildCard(s));
    assert.equal(r.Audio, 'Englisch: TRUEHD 8 Ch');
    assert.equal(r.Untertitel, 'Deutsch, PGSSUB');
    // Ohne Item-Abruf keine Gesamtbitrate der Datei.
    assert.equal(r.Bitrate, 'Video 64.2 Mbps (gilt unverändert für die Wiedergabe)');
});

test('Karte: Remux mit Dolby Vision weist auf mögliches Entfernen hin (nur Fixture)', () => {
    const card = buildCard(session({ TranscodingInfo: transcoding({ IsVideoDirect: true, IsAudioDirect: true, Framerate: 900 }) }));
    assert.equal(card.badge.label, 'Remuxen');
    assert.match(card.note, /Dolby-Vision/);
    assert.equal(rows(card).Hardware, undefined);
    assert.equal(rows(card).Fortschritt, '25.0%');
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
    }));
    assert.equal(card.badge.label, 'Audio-Transkodierung');
    assert.equal(rows(card).Video, undefined);
    assert.equal(rows(card).Hardware, undefined);
    assert.equal(rows(card).Audio, 'Deutsch: FLAC 6 Ch → AAC 2 Ch');
});
