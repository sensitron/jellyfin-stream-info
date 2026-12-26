// Stream-Info: reine Logik als benannte Exporte (node --test), Seiten-Controller als Default-Export.
// Feldableitungen und Wortlaut folgen dem "Wiedergabe-Informationen"-Overlay von jellyfin-web
// (components/playerstats) bzw. dessen strings/de.json.

const POLL_MS = 3000;
const TIMEOUT_MS = 10000;
const TICKS_PER_SECOND = 1e7;

// Alle sichtbaren Texte. Wortlaut möglichst aus jellyfin-web (de.json / en-us.json); die Schlüssel
// ab ContainerNotSupported sind alle Werte von MediaBrowser.Model.Session.TranscodeReason (12.4).
export const STRINGS = {
    de: {
        pageTitle: 'Stream Info',
        empty: 'Zurzeit läuft keine Wiedergabe.',
        loading: 'Wird geladen …',
        footer: 'Bitraten sind Nennwerte: Durchschnitt laut Datei bzw. Zielvorgabe oder FFmpeg-Meldung. Gemessen wird der tatsächliche Netzwerkdurchsatz nicht. Aktualisierung etwa alle 3 Sekunden.',
        error: 'Die Sitzungen konnten nicht abgerufen werden. Neuer Versuch läuft.',
        staleSince: 'Angezeigt wird der Stand von {time}.',
        badgeDirect: 'Direct Play',
        badgeRemux: 'Remuxen',
        badgeAudio: 'Audio-Transkodierung',
        badgeVideo: 'Transkodierung',
        badgePending: 'Serververarbeitung',
        badgeUnknown: 'Unbekannt',
        badgeDetermining: 'Wird ermittelt …',
        unknownDevice: 'Unbekanntes Gerät',
        unknownLanguage: 'Unbekannte Sprache',
        paused: 'Pausiert',
        copied: 'kopiert',
        assumedTrack: 'Spur angenommen',
        forced: 'Forced',
        external: 'extern',
        video: 'Video',
        audio: 'Audio',
        subtitle: 'Untertitel',
        bitrate: 'Bitrate',
        bitrateFile: 'Datei {value}',
        bitrateVideo: 'Video {value}',
        bitrateTarget: 'Ziel {value}',
        noteDirectBitrate: 'gilt unverändert für die Wiedergabe',
        noteRemuxBitrate: 'Bild und Ton unverändert',
        noteAudioBitrate: 'Bild unverändert',
        targetCodecs: 'Zielcodecs',
        progressSpeed: 'Fortschritt / Geschwindigkeit',
        progress: 'Fortschritt',
        lead: 'Vorsprung',
        leadValue: '{time} vor der Wiedergabe',
        hardware: 'Hardware',
        cpu: 'Prozessor',
        gpu: 'Grafikeinheit ({name})',
        reasons: 'Gründe',
        container: 'Container',
        videoAttributes: 'Video Attribute',
        audioAttributes: 'Audio Attribute',
        videoProfile: 'Video Profil',
        videoBitDepth: 'Video Bittiefe',
        videoColors: 'Video Farben',
        audioDetails: 'Audio Details',
        bits: '{value} Bit',
        dolbyProfile: 'Dolby Vision Profil {profile}',
        details: 'Details',
        groupTranscoding: 'Transkodierungsinfo',
        groupRemux: 'Remux-Information',
        groupDirectStreaming: 'Direct Streaming-Informationen',
        groupOriginal: 'Original Medium-Information',
        noteDetermining: 'Noch nicht bestätigt, ob der Server das Video unverändert ausliefert.',
        notePending: 'Noch keine FFmpeg-Daten vom Server – kann Remux oder Transkodierung sein.',
        noteClientOnly: 'Laut Meldung des Geräts; der Server meldet keinen FFmpeg-Lauf.',
        noteDolbyVision: 'Beim Kopieren kann der Server Dolby-Vision-Metadaten entfernen; das wird nicht gemeldet.',
        noteBurnLikely: 'Die Untertitel werden wahrscheinlich ins Bild eingebrannt.',
        noteBurnLikelyAdvice: 'Die Untertitel werden wahrscheinlich ins Bild eingebrannt. Ohne Untertitel muss das Video eventuell nicht neu kodiert werden; es kann aber auch andere Ursachen haben.',
        noteBurnPossible: 'Der Untertitel wird möglicherweise ins Bild eingebrannt, das bremst die Transkodierung. Der Server meldet das nicht.',
        ContainerNotSupported: 'Der Container wird nicht unterstützt',
        VideoCodecNotSupported: 'Der Videocodec wird nicht unterstützt',
        AudioCodecNotSupported: 'Der Audiocodec wird nicht unterstützt',
        SubtitleCodecNotSupported: 'Der Untertitelcodec wird nicht unterstützt',
        AudioIsExternal: 'Der Audiostrom ist extern',
        SecondaryAudioNotSupported: 'Sekundäre Audiospuren werden nicht unterstützt',
        StreamCountExceedsLimit: 'Die Anzahl der Streams überschreitet das Limit',
        VideoProfileNotSupported: 'Das Profil des Videocodecs wird nicht unterstützt',
        VideoRangeTypeNotSupported: 'Der Dynamikumfang des Videos wird nicht unterstützt',
        VideoCodecTagNotSupported: 'Das Video-Codec-Tag wird nicht unterstützt',
        VideoLevelNotSupported: 'Das Level des Videocodecs wird nicht unterstützt',
        VideoResolutionNotSupported: 'Die Videoauflösung wird nicht unterstützt',
        VideoBitDepthNotSupported: 'Die Bittiefe des Videos wird nicht unterstützt',
        VideoFramerateNotSupported: 'Die Bildfrequenz des Videos wird nicht unterstützt',
        VideoRotationNotSupported: 'Die Video Rotation wird nicht unterstützt',
        RefFramesNotSupported: 'Referenzbilder werden nicht unterstützt',
        AnamorphicVideoNotSupported: 'Anamorphotisches Video wird nicht unterstützt',
        InterlacedVideoNotSupported: 'Videos im Zeilensprungverfahren werden nicht unterstützt',
        AudioChannelsNotSupported: 'Die Anzahl der Audiokanäle wird nicht unterstützt',
        AudioProfileNotSupported: 'Das Profil des Audiocodecs wird nicht unterstützt',
        AudioSampleRateNotSupported: 'Die Abtastrate des Audios wird nicht unterstützt',
        AudioBitDepthNotSupported: 'Die Bittiefe des Tons wird nicht unterstützt',
        ContainerBitrateExceedsLimit: 'Die Bitrate des Videos übersteigt das Limit',
        VideoBitrateNotSupported: 'Die Bitrate des Videos wird nicht unterstützt',
        AudioBitrateNotSupported: 'Die Audio-Bitrate wird nicht unterstützt',
        UnknownVideoStreamInfo: 'Die Video-Stream-Info ist unbekannt',
        UnknownAudioStreamInfo: 'Die Audio-Stream-Info ist unbekannt',
        DirectPlayError: 'Es gab einen Fehler beim Start der Direktwiedergabe'
    },
    en: {
        pageTitle: 'Stream Info',
        empty: 'Nothing is playing at the moment.',
        loading: 'Loading …',
        footer: 'Bitrates are nominal values: the average according to the file, the target setting or FFmpeg. Actual network throughput is not measured. Updates about every 3 seconds.',
        error: 'The sessions could not be loaded. Retrying.',
        staleSince: 'Showing the state as of {time}.',
        badgeDirect: 'Direct Play',
        badgeRemux: 'Remuxing',
        badgeAudio: 'Audio transcoding',
        badgeVideo: 'Transcoding',
        badgePending: 'Server processing',
        badgeUnknown: 'Unknown',
        badgeDetermining: 'Determining …',
        unknownDevice: 'Unknown device',
        unknownLanguage: 'Unknown language',
        paused: 'Paused',
        copied: 'copied',
        assumedTrack: 'track assumed',
        forced: 'Forced',
        external: 'external',
        video: 'Video',
        audio: 'Audio',
        subtitle: 'Subtitles',
        bitrate: 'Bitrate',
        bitrateFile: 'File {value}',
        bitrateVideo: 'Video {value}',
        bitrateTarget: 'Target {value}',
        noteDirectBitrate: 'applies unchanged to playback',
        noteRemuxBitrate: 'video and audio unchanged',
        noteAudioBitrate: 'video unchanged',
        targetCodecs: 'Target codecs',
        progressSpeed: 'Progress / speed',
        progress: 'Progress',
        lead: 'Lead',
        leadValue: '{time} ahead of playback',
        hardware: 'Hardware',
        cpu: 'CPU',
        gpu: 'GPU ({name})',
        reasons: 'Reasons',
        container: 'Container',
        videoAttributes: 'Video attributes',
        audioAttributes: 'Audio attributes',
        videoProfile: 'Video profile',
        videoBitDepth: 'Video bit depth',
        videoColors: 'Video colors',
        audioDetails: 'Audio details',
        bits: '{value} bit',
        dolbyProfile: 'Dolby Vision Profile {profile}',
        details: 'Details',
        groupTranscoding: 'Transcoding Info',
        groupRemux: 'Remuxing Info',
        groupDirectStreaming: 'Direct Streaming Info',
        groupOriginal: 'Original Media Info',
        noteDetermining: 'Not yet confirmed that the server delivers the file unchanged.',
        notePending: 'No FFmpeg data from the server yet – this can be remuxing or transcoding.',
        noteClientOnly: 'As reported by the device; the server reports no FFmpeg process.',
        noteDolbyVision: 'When copying, the server may remove Dolby Vision metadata; this is not reported.',
        noteBurnLikely: 'The subtitles are probably being burned into the picture.',
        noteBurnLikelyAdvice: 'The subtitles are probably being burned into the picture. Turning them off may avoid re-encoding the video, but there can be other causes.',
        noteBurnPossible: 'The subtitle may be burned into the picture, which slows down transcoding. The server does not report this.',
        ContainerNotSupported: 'The container is not supported',
        VideoCodecNotSupported: 'The video codec is not supported',
        AudioCodecNotSupported: 'The audio codec is not supported',
        SubtitleCodecNotSupported: 'The subtitle codec is not supported',
        AudioIsExternal: 'The audio stream is external',
        SecondaryAudioNotSupported: 'Secondary audio tracks are not supported',
        StreamCountExceedsLimit: 'The number of streams exceeds the limit',
        VideoProfileNotSupported: 'The video codec\'s profile is not supported',
        VideoRangeTypeNotSupported: 'The video\'s range type is not supported',
        VideoCodecTagNotSupported: 'The video codec tag is not supported',
        VideoLevelNotSupported: 'The video codec\'s level is not supported',
        VideoResolutionNotSupported: 'The video\'s resolution is not supported',
        VideoBitDepthNotSupported: 'The video\'s bit depth is not supported',
        VideoFramerateNotSupported: 'The video\'s framerate is not supported',
        VideoRotationNotSupported: 'The video rotation is not supported',
        RefFramesNotSupported: 'Reference frames are not supported',
        AnamorphicVideoNotSupported: 'Anamorphic video is not supported',
        InterlacedVideoNotSupported: 'Interlaced video is not supported',
        AudioChannelsNotSupported: 'The number of audio channels is not supported',
        AudioProfileNotSupported: 'The audio codec\'s profile is not supported',
        AudioSampleRateNotSupported: 'The audio\'s sample rate is not supported',
        AudioBitDepthNotSupported: 'The audio\'s bit depth is not supported',
        ContainerBitrateExceedsLimit: 'The video\'s bitrate exceeds the limit',
        VideoBitrateNotSupported: 'The video\'s bitrate is not supported',
        AudioBitrateNotSupported: 'The audio\'s bitrate is not supported',
        UnknownVideoStreamInfo: 'The video stream info is unknown',
        UnknownAudioStreamInfo: 'The audio stream info is unknown',
        DirectPlayError: 'There was an error starting direct playback'
    }
};
export const REASON_KEYS = [
    'ContainerNotSupported',
    'VideoCodecNotSupported',
    'AudioCodecNotSupported',
    'SubtitleCodecNotSupported',
    'AudioIsExternal',
    'SecondaryAudioNotSupported',
    'StreamCountExceedsLimit',
    'VideoProfileNotSupported',
    'VideoRangeTypeNotSupported',
    'VideoCodecTagNotSupported',
    'VideoLevelNotSupported',
    'VideoResolutionNotSupported',
    'VideoBitDepthNotSupported',
    'VideoFramerateNotSupported',
    'VideoRotationNotSupported',
    'RefFramesNotSupported',
    'AnamorphicVideoNotSupported',
    'InterlacedVideoNotSupported',
    'AudioChannelsNotSupported',
    'AudioProfileNotSupported',
    'AudioSampleRateNotSupported',
    'AudioBitDepthNotSupported',
    'ContainerBitrateExceedsLimit',
    'VideoBitrateNotSupported',
    'AudioBitrateNotSupported',
    'UnknownVideoStreamInfo',
    'UnknownAudioStreamInfo',
    'DirectPlayError'
];

// ContainerBitrateExceedsLimit fehlt bewusst: Damit kopiert der Server das Video oft trotzdem.
const VIDEO_REASONS = new Set(REASON_KEYS.filter((key) => /^(Video|UnknownVideo)|^(RefFrames|Anamorphic|Interlaced)/.test(key)));

/** Der Web-Client setzt <html lang> auf seine Anzeigesprache (Benutzereinstellung, sonst Browser). */
export function uiLanguage(culture) {
    return /^de([-_]|$)/i.test(culture || '') ? 'de' : 'en';
}

export function translate(lang, key, values = {}) {
    return (STRINGS[lang] || STRINGS.en)[key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}

const LOCALES = { de: 'de-DE', en: 'en-US' };

function number(value, lang, minDigits, maxDigits = minDigits) {
    return value.toLocaleString(LOCALES[lang] || LOCALES.en,
        { minimumFractionDigits: minDigits, maximumFractionDigits: maxDigits, useGrouping: false });
}

const HARDWARE = {
    amf: 'AMD AMF',
    qsv: 'Intel Quick Sync',
    nvenc: 'NVIDIA NVENC',
    v4l2m2m: 'V4L2',
    vaapi: 'VA-API',
    videotoolbox: 'Apple VideoToolbox',
    rkmpp: 'Rockchip MPP'
};

// ISO-639-2/B-Kürzel, die Intl.DisplayNames nicht kennt.
const LANGUAGE_ALIASES = { ger: 'de', fre: 'fr', dut: 'nl', gre: 'el', cze: 'cs', rum: 'ro', slo: 'sk', per: 'fa', chi: 'zh', ice: 'is' };

const positive = (value) => typeof value === 'number' && Number.isFinite(value) && value > 0;
const join = (parts, separator = ', ') => parts.filter(Boolean).join(separator);
const row = (label, value, warn) => (value ? { label, value, warn: Boolean(warn) } : null);
const upper = (codec) => (codec ? String(codec).toUpperCase() : '');

export function formatBitrate(bitrate, lang = 'en') {
    if (!positive(bitrate)) return '';
    return bitrate > 1000000 ? `${number(bitrate / 1000000, lang, 1)} Mbps` : `${Math.floor(bitrate / 1000)} Kbps`;
}

export function formatSize(bytes, lang = 'en') {
    if (!positive(bytes)) return '';
    const exponent = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${number(bytes / 1024 ** exponent, lang, 1)} ${exponent ? `${'KMGTP'[exponent - 1]}iB` : 'Bytes'}`;
}

export function formatDuration(seconds) {
    if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return '';
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = String(total % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export function languageName(code, lang = 'en') {
    if (!code || code === 'und') return '';
    try {
        const names = new Intl.DisplayNames([lang], { type: 'language', fallback: 'none' });
        return names.of(LANGUAGE_ALIASES[code] || code) || code;
    } catch {
        return code;
    }
}

export function reasonTexts(reasons, lang = 'en') {
    const list = Array.isArray(reasons) ? reasons : String(reasons || '').split(',');
    return list.map((r) => String(r).trim()).filter((r) => r && r !== '0')
        .map((r) => (REASON_KEYS.includes(r) ? translate(lang, r) : r));
}

export function hardwareText(type, lang = 'en') {
    if (!type || type === 'none') return translate(lang, 'cpu');
    return translate(lang, 'gpu', { name: HARDWARE[type] || type });
}

// DTOs melden oft Profil = Codec ("DTS"/"DTS") oder ein Profil, das den Codec schon nennt ("DTS-HD MA").
export function audioCodecText(stream) {
    const codec = upper(stream.Codec);
    const profile = stream.Profile ? String(stream.Profile) : '';
    if (!profile || profile.toLowerCase() === codec.toLowerCase()) return codec;
    if (profile.toLowerCase().includes(codec.toLowerCase())) return profile;
    return join([codec, profile], ' ');
}

/** Sprache, Codec und in Klammern Forced/extern. */
export function subtitleText(stream, lang = 'en') {
    const flags = join([stream.IsForced ? translate(lang, 'forced') : '', stream.IsExternal ? translate(lang, 'external') : '']);
    const text = join([languageName(stream.Language, lang) || translate(lang, 'unknownLanguage'), upper(stream.Codec)]);
    return flags ? `${text} (${flags})` : text;
}

/**
 * Einbrennen meldet /Sessions nicht. Sicher ist nur die Folge: Bei Zustellart "Encode" kopiert der
 * Server das Video nie (EncodingHelper.CanStreamCopyVideo), die Zustellart selbst fehlt aber.
 * SubtitleCodecNotSupported setzt der StreamBuilder nur in der Direct-Play-Prüfung; sie entfällt
 * z. B. bei überschrittenem Bitratenlimit. Bild-Untertitel bei neu kodiertem Video werden deshalb
 * als "wahrscheinlich" eingebrannt gemeldet (Ausnahme: ein Client rendert PGS selbst). Text-
 * Untertitel: nur mit diesem Grund "möglich", sonst keine Aussage. Der Rat, Untertitel abzuschalten,
 * entfällt, wenn ein gemeldeter Grund für sich schon das Neukodieren erzwingen kann.
 */
export function burnIn(stream, reasons, kind) {
    if (kind !== 'video' || !stream) return null;
    if (stream.IsTextSubtitleStream === false) {
        const list = Array.isArray(reasons) ? reasons : String(reasons || '').split(',');
        return list.some((r) => VIDEO_REASONS.has(String(r).trim())) ? 'noteBurnLikely' : 'noteBurnLikelyAdvice';
    }
    return reasonTexts(reasons).includes(STRINGS.en.SubtitleCodecNotSupported) ? 'noteBurnPossible' : null;
}

export function videoRangeText(stream, lang = 'en') {
    if (!stream) return '';
    if (stream.VideoDoViTitle) return stream.VideoDoViTitle;
    const type = stream.VideoRangeType;
    if (type && type.startsWith('DOVI')) {
        return stream.DvProfile != null ? translate(lang, 'dolbyProfile', { profile: stream.DvProfile }) : 'Dolby Vision';
    }
    if (type === 'HDR10Plus') return 'HDR10+';
    if (type && type !== 'Unknown') return type;
    return stream.VideoRange && stream.VideoRange !== 'Unknown' ? stream.VideoRange : '';
}

const badge = (kind, key, lang) => ({ kind, label: translate(lang, key) });

/**
 * Was passiert wirklich? PlayMethod meldet der Client, TranscodingInfo der FFmpeg-Lauf des Servers.
 * Der Server verwirft TranscodingInfo bei jeder Meldung ungleich "Transcode"; bei "DirectPlay"
 * ist ein noch vorhandener Eintrag ein Nachläufer. Audiotitel haben kein Video, dort ist
 * IsVideoDirect immer false.
 */
export function playMethod(session, hasVideo, lang = 'en') {
    const method = session.PlayState?.PlayMethod;
    const info = session.TranscodingInfo;
    if (method === 'DirectPlay') return badge('direct', 'badgeDirect', lang);
    if (method === 'Determining') return badge('determining', 'badgeDetermining', lang);
    if (info) {
        if (hasVideo && !info.IsVideoDirect) return badge('video', 'badgeVideo', lang);
        if (!info.IsAudioDirect) return badge('audio', 'badgeAudio', lang);
        return badge('remux', 'badgeRemux', lang);
    }
    if (method === 'DirectStream') return badge('remux', 'badgeRemux', lang);
    if (method === 'Transcode') return badge('pending', 'badgePending', lang);
    return badge('unknown', 'badgeUnknown', lang);
}

const HOLD_MS = 5000;
const CONFIRM_MS = 5000;
const CONFIRM_FALLBACK_MS = 30000;
// Liegen die Abrufe weiter auseinander (Tab verdeckt, Fehler), wurde dazwischen nichts beobachtet.
const GAP_MS = 8000;

/**
 * "DirectPlay" ist nicht sofort glaubwürdig: Meldet der Client "Transcode", während kein FFmpeg-Job
 * existiert (Start, Sprung, Spurwechsel), schreibt der Server das auf "DirectPlay" um und wiederholt
 * diese Meldung sekündlich, bis der Client wieder selbst meldet (PlaystateController.ValidatePlayMethod,
 * SessionInfo.StartAutomaticProgress). Dabei wird TranscodingInfo abwechselnd gelöscht und von FFmpeg
 * neu gesetzt. LastPlaybackCheckIn ändert sich nur bei echten Meldungen des Clients.
 * memory: Map, die der Aufrufer zwischen den Abrufen behält. Wechseln Quelle, Ton- oder Untertitelspur
 * oder liegt eine Beobachtungslücke dazwischen, beginnt die Bestätigung neu. Die PlaySessionId
 * liefert /Sessions nicht.
 */
export function settleSession(memory, session, now) {
    const key = `${session.Id}|${session.NowPlayingItem?.Id}`;
    const playState = session.PlayState || {};
    const signature = JSON.stringify([playState.MediaSourceId, playState.AudioStreamIndex, playState.SubtitleStreamIndex]);
    let state = memory.get(key);
    if (!state || state.signature !== signature || now - state.seenAt > GAP_MS) {
        state = { signature };
        memory.set(key, state);
    }
    state.seenAt = now;
    const method = session.PlayState?.PlayMethod;
    const info = session.TranscodingInfo;
    const live = info && (info.Framerate != null || info.CompletionPercentage != null);
    const as = (PlayMethod, TranscodingInfo) => ({ ...session, PlayState: { ...session.PlayState, PlayMethod }, TranscodingInfo });

    if (method !== 'DirectPlay' || live) {
        state.since = undefined;
        state.confirmed = false;
        if (info && (live || method === 'Transcode')) state.held = { info, at: now };
        return method === 'DirectPlay' ? as('Transcode', info) : session;
    }
    if (state.held && now - state.held.at < HOLD_MS) return as('Transcode', state.held.info);
    if (info) {
        state.since = undefined;
        state.confirmed = false;
    }
    if (state.confirmed) return session;
    if (state.since === undefined) {
        state.since = now;
        state.checkIn = session.LastPlaybackCheckIn;
    }
    const waited = now - state.since;
    const newReport = session.LastPlaybackCheckIn !== state.checkIn;
    state.checkIn = session.LastPlaybackCheckIn;
    state.confirmed = (newReport && waited >= CONFIRM_MS) || waited >= CONFIRM_FALLBACK_MS;
    return state.confirmed ? session : as('Determining', null);
}

/** settleSession für alle Sitzungen eines Abrufs; Stände nicht mehr laufender Wiedergaben entfallen. */
export function settleSessions(memory, sessions, now) {
    const keys = new Set(sessions.map((s) => `${s.Id}|${s.NowPlayingItem?.Id}`));
    for (const key of memory.keys()) {
        if (!keys.has(key)) memory.delete(key);
    }
    return sessions.map((s) => settleSession(memory, s, now));
}

export function titleText(item) {
    if (item.Type === 'Episode') {
        const pad = (n) => String(n).padStart(2, '0');
        const season = item.ParentIndexNumber != null ? `S${pad(item.ParentIndexNumber)}` : '';
        const episode = item.IndexNumber != null ? `E${pad(item.IndexNumber)}` : '';
        return join([item.SeriesName, season + episode, item.Name], ' · ');
    }
    const name = join([item.AlbumArtist, item.Name], ' · ');
    return item.ProductionYear && name ? `${name} (${item.ProductionYear})` : name;
}

/** Quelle: bevorzugt die abgespielte Version aus dem Item-Abruf, sonst die Streams aus /Sessions. */
export function pickSource(session, item) {
    const sources = item?.MediaSources || [];
    const wanted = session.PlayState?.MediaSourceId;
    const source = sources.find((s) => s.Id === wanted) || (sources.length === 1 ? sources[0] : null);
    return {
        container: source?.Container || session.NowPlayingItem?.Container || '',
        size: source?.Size,
        bitrate: source?.Bitrate,
        streams: source?.MediaStreams || session.NowPlayingItem?.MediaStreams || []
    };
}

function selectedAudio(streams, index) {
    const audio = streams.filter((s) => s.Type === 'Audio');
    if (index != null) return { stream: audio.find((s) => s.Index === index), assumed: false };
    return { stream: audio.find((s) => s.IsDefault) || audio[0], assumed: audio.length > 1 };
}

function resolution(width, height) {
    return positive(width) && positive(height) ? `${width}×${height}` : '';
}

function videoRow(video, info, kind, lang) {
    if (!video) return '';
    const sourceRange = videoRangeText(video, lang);
    const source = join([upper(video.Codec), resolution(video.Width, video.Height), sourceRange], ' ');
    if (kind === 'direct') return source;
    if (kind === 'video') {
        // Der Server meldet den Dynamikumfang der Ausgabe nicht; sicher ist nur SDR bleibt SDR.
        const range = video.VideoRange === 'SDR' ? 'SDR' : '';
        const target = join([upper(info.VideoCodec), resolution(info.Width, info.Height), range], ' ');
        return target ? `${source} → ${target}` : source;
    }
    return kind === 'remux' || kind === 'audio' ? `${source} → ${translate(lang, 'copied')}` : source;
}

function channels(count) {
    return positive(count) ? `${count} Ch` : '';
}

function audioRow(audio, info, kind, lang) {
    if (!audio.stream) return '';
    const stream = audio.stream;
    const source = join([languageName(stream.Language, lang), join([audioCodecText(stream), channels(stream.Channels)], ' ')], ': ')
        + (audio.assumed ? ` (${translate(lang, 'assumedTrack')})` : '');
    if (kind === 'direct' || !info) return source;
    if (info.IsAudioDirect) return `${source} → ${translate(lang, 'copied')}`;
    const target = join([upper(info.AudioCodec), channels(info.AudioChannels)], ' ');
    return target ? `${source} → ${target}` : source;
}

function selectedSubtitle(streams, index) {
    if (index == null || index < 0) return undefined;
    return streams.find((s) => s.Type === 'Subtitle' && s.Index === index);
}

// Die Ausgabe-Bitrate zählt nur beim Neukodieren des Videos (wie im Overlay). Bei kopiertem
// Video ist TranscodingInfo.Bitrate eine Obergrenze aus der Anfrage und liegt oft über der Datei.
function targetCodecs(info, hasVideo, kind, lang) {
    const codec = (name, direct) => (name ? upper(name) + (direct ? ' (direct)' : '') : '');
    return join([
        hasVideo ? codec(info.VideoCodec, info.IsVideoDirect) : '',
        codec(info.AudioCodec, info.IsAudioDirect),
        channels(info.AudioChannels),
        kind === 'video' ? formatBitrate(info.Bitrate, lang) : ''
    ]);
}

/** Nennbitrate der Datei, beim Neukodieren zusätzlich die Zielvorgabe. */
function bitrateRow(source, video, info, kind, lang) {
    const part = (key, value) => {
        const text = formatBitrate(value, lang);
        return text && translate(lang, key, { value: text });
    };
    const file = join([part('bitrateFile', source.bitrate), part('bitrateVideo', video?.BitRate)]);
    if (kind === 'video') return join([file, part('bitrateTarget', info?.Bitrate)], ' → ');
    if (!file) return '';
    const notes = { direct: 'noteDirectBitrate', remux: 'noteRemuxBitrate', audio: 'noteAudioBitrate' };
    return notes[kind] ? `${file} (${translate(lang, notes[kind])})` : file;
}

/** Fortschritt, Geschwindigkeit und Vorsprung des FFmpeg-Laufs. */
export function progress(info, video, kind, positionSeconds, durationSeconds, lang = 'en') {
    const percent = info.CompletionPercentage;
    const hasPercent = positive(percent) && percent <= 100.5;
    let lead = null;
    if (hasPercent && positive(durationSeconds) && typeof positionSeconds === 'number') {
        const seconds = (Math.min(percent, 100) / 100) * durationSeconds - positionSeconds;
        if (seconds >= 0) lead = seconds;
    }
    const parts = hasPercent ? [`${number(Math.min(percent, 100), lang, 1)}%`] : [];
    let slow = false;
    const fps = info.Framerate;
    // fps ist nur beim Neukodieren des Videos aussagekräftig.
    if (kind === 'video' && positive(fps)) {
        const original = video?.ReferenceFrameRate || video?.RealFrameRate || video?.AverageFrameRate;
        const rounded = number(fps, lang, 0, 1);
        parts.push(positive(original) ? `${rounded} fps (${number(fps / original, lang, 2)}x)` : `${rounded} fps`);
        // Bei großem Vorsprung bremst der Server FFmpeg absichtlich; dann keine Warnung.
        slow = positive(original) && fps < original * 0.99 && !(lead >= 60) && !(percent >= 99.5);
    }
    return { text: parts.join(' / '), slow, lead };
}

/** Komplettes Anzeigemodell einer Karte. Fehlende Werte erzeugen keine Zeile. */
export function buildCard(session, item, lang = 'en') {
    const t = (key, values) => translate(lang, key, values);
    const nowPlaying = session.NowPlayingItem;
    const state = session.PlayState || {};
    const source = pickSource(session, item);
    const video = source.streams.find((s) => s.Type === 'Video');
    const audio = selectedAudio(source.streams, state.AudioStreamIndex);
    const subtitle = selectedSubtitle(source.streams, state.SubtitleStreamIndex);
    const method = playMethod(session, Boolean(video) || nowPlaying.MediaType === 'Video', lang);
    const info = method.kind === 'direct' || method.kind === 'determining' ? null : session.TranscodingInfo;

    const position = typeof state.PositionTicks === 'number' ? state.PositionTicks / TICKS_PER_SECOND : null;
    const duration = positive(nowPlaying.RunTimeTicks) ? nowPlaying.RunTimeTicks / TICKS_PER_SECOND : null;

    const essentials = [
        row(t('video'), videoRow(video, info, method.kind, lang)),
        row(t('audio'), audioRow(audio, info, method.kind, lang)),
        row(t('subtitle'), subtitle ? subtitleText(subtitle, lang) : ''),
        row(t('bitrate'), bitrateRow(source, video, info, method.kind, lang))
    ];

    const transcode = [];
    if (info) {
        const done = progress(info, video, method.kind, position, duration, lang);
        transcode.push(
            row(t('targetCodecs'), targetCodecs(info, Boolean(video), method.kind, lang)),
            row(t(method.kind === 'video' ? 'progressSpeed' : 'progress'), done.text, done.slow),
            row(t('lead'), done.lead === null ? '' : t('leadValue', { time: formatDuration(done.lead) })),
            row(t('hardware'), method.kind === 'video' ? hardwareText(info.HardwareAccelerationType, lang) : ''),
            row(t('reasons'), reasonTexts(info.TranscodeReasons, lang).join('\n'))
        );
    }

    const frameRate = video?.AverageFrameRate || video?.RealFrameRate;
    const original = [
        row(t('container'), join([source.container, formatSize(source.size, lang), formatBitrate(source.bitrate, lang)])),
        row(t('videoAttributes'), video && join([
            formatBitrate(video.BitRate, lang),
            positive(frameRate) ? `${number(frameRate, lang, 2)} fps` : ''
        ])),
        row(t('audioAttributes'), audio.stream && formatBitrate(audio.stream.BitRate, lang))
    ];

    const details = [];
    if (video) {
        details.push(
            row(t('videoProfile'), join([video.Profile, positive(video.Level) ? `Lv ${video.Level}` : ''])),
            row(t('videoBitDepth'), join([positive(video.BitDepth) ? t('bits', { value: video.BitDepth }) : '', video.PixelFormat,
                video.VideoRangeType === 'Unknown' ? '' : video.VideoRangeType])),
            row(t('videoColors'), join([
                video.ColorSpace ? `${video.ColorSpace}(m)` : '',
                video.ColorPrimaries ? `${video.ColorPrimaries}(p)` : '',
                video.ColorTransfer ? `${video.ColorTransfer}(t)` : ''
            ]))
        );
    }
    if (audio.stream) {
        details.push(row(t('audioDetails'), join([
            positive(audio.stream.SampleRate) ? `${audio.stream.SampleRate} Hz` : '',
            positive(audio.stream.BitDepth) ? t('bits', { value: audio.stream.BitDepth }) : '',
            audio.stream.ChannelLayout
        ])));
    }

    const notes = [];
    if (method.kind === 'determining') notes.push(t('noteDetermining'));
    if (method.kind === 'pending') notes.push(t('notePending'));
    if (method.kind === 'remux' && !info) notes.push(t('noteClientOnly'));
    if ((method.kind === 'remux' || method.kind === 'audio') && video?.VideoRangeType?.startsWith('DOVI')) {
        notes.push(t('noteDolbyVision'));
    }
    const burn = burnIn(subtitle, info?.TranscodeReasons, method.kind);
    if (burn) notes.push(t(burn));

    const headings = { remux: 'groupRemux', audio: 'groupDirectStreaming' };

    return {
        key: session.Id,
        device: session.DeviceName || t('unknownDevice'),
        badge: method,
        client: join([join([session.Client, session.ApplicationVersion], ' '), session.UserName, session.RemoteEndPoint], ' · '),
        title: titleText(nowPlaying),
        time: join([
            join([position === null ? '' : formatDuration(position), duration === null ? '' : formatDuration(duration)], ' / '),
            state.IsPaused ? t('paused') : ''
        ], ' · '),
        essentials: essentials.filter(Boolean),
        groups: [
            { name: t(headings[method.kind] || 'groupTranscoding'), rows: transcode.filter(Boolean) },
            { name: t('groupOriginal'), rows: original.filter(Boolean) }
        ].filter((g) => g.rows.length),
        details: details.filter(Boolean),
        note: notes.join(' ')
    };
}

export function activeSessions(sessions) {
    return (Array.isArray(sessions) ? sessions : [])
        .filter((s) => s && s.NowPlayingItem)
        .sort((a, b) => String(a.DeviceName).localeCompare(String(b.DeviceName)) || String(a.Id).localeCompare(String(b.Id)));
}

// ---------- Seite (nur Browser). Servertexte ausschließlich über textContent. ----------

function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function definitionList(rows) {
    const list = element('dl');
    for (const entry of rows) {
        list.append(element('dt', '', entry.label), element('dd', entry.warn ? 'si-warn' : '', entry.value));
    }
    return list;
}

function createCardNode() {
    const node = element('div', 'paperList si-card');
    const body = element('div');
    const details = element('details');
    const content = element('div');
    const summary = element('summary');
    details.append(summary, content);
    node.append(body, details);
    return { node, body, details, summary, content };
}

// Das <details>-Element bleibt je Sitzung erhalten, damit es beim Aktualisieren offen bleibt.
function updateCardNode(card, model, summary) {
    card.summary.textContent = summary;
    const head = element('div', 'si-head');
    const badge = element('span', 'si-badge', model.badge.label);
    badge.dataset.kind = model.badge.kind;
    head.append(element('h3', 'si-device', model.device), badge);
    const parts = [head];
    if (model.client) parts.push(element('div', 'si-sub secondaryText', model.client));
    if (model.title) parts.push(element('div', 'si-title', model.title));
    if (model.time) parts.push(element('div', 'si-sub', model.time));
    if (model.essentials.length) parts.push(definitionList(model.essentials));
    for (const group of model.groups) parts.push(element('h4', '', group.name), definitionList(group.rows));
    if (model.note) parts.push(element('p', 'fieldDescription', model.note));
    card.body.replaceChildren(...parts);
    card.details.hidden = !model.details.length;
    card.content.replaceChildren(definitionList(model.details));
}

export default function StreamInfoController(view) {
    const container = view.querySelector('.si-cards');
    const errorBox = view.querySelector('.si-error');
    const empty = view.querySelector('.si-empty');
    const loading = view.querySelector('.si-loading');
    const cards = new Map();
    const items = new Map(); // ein Item-Abruf je Item-ID (Größe, Gesamtbitrate, Versionen)
    const playMemory = new Map(); // siehe settleSession
    let timer = null;
    let running = false;
    let busy = false;
    let lastSuccess = null;

    const language = () => uiLanguage(document.documentElement.lang);

    // Feste Texte der Seite; bei jedem Durchlauf, weil die Anzeigesprache umgestellt werden kann.
    function applyStaticTexts(lang) {
        for (const node of view.querySelectorAll('[data-i18n]')) {
            const text = translate(lang, node.dataset.i18n);
            if (node.textContent !== text) node.textContent = text;
        }
    }

    function loadItem(id) {
        if (!items.has(id)) {
            const entry = { data: null };
            items.set(id, entry);
            window.ApiClient.getItem(window.ApiClient.getCurrentUserId(), id)
                .then((data) => { entry.data = data; })
                .catch((error) => console.warn('[StreamInfo] Medieninfo nicht abrufbar', error?.status || error));
        }
        return items.get(id).data;
    }

    function render(sessions) {
        const lang = language();
        applyStaticTexts(lang);
        const active = settleSessions(playMemory, activeSessions(sessions), Date.now());
        const seen = new Set();
        active.forEach((session, position) => {
            const model = buildCard(session, loadItem(session.NowPlayingItem.Id), lang);
            let card = cards.get(model.key);
            if (!card) {
                card = createCardNode();
                cards.set(model.key, card);
            }
            updateCardNode(card, model, translate(lang, 'details'));
            if (container.children[position] !== card.node) container.insertBefore(card.node, container.children[position] || null);
            seen.add(model.key);
        });
        for (const [key, card] of cards) {
            if (!seen.has(key)) {
                card.node.remove();
                cards.delete(key);
            }
        }
        empty.hidden = active.length > 0;
    }

    async function fetchSessions() {
        let timeout;
        try {
            return await Promise.race([
                window.ApiClient.getJSON(window.ApiClient.getUrl('Sessions')),
                new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS); })
            ]);
        } finally {
            clearTimeout(timeout);
        }
    }

    // Genau eine Timer-Kette: der nächste Durchlauf wird erst nach Ende des aktuellen geplant.
    async function tick() {
        clearTimeout(timer);
        timer = null;
        if (!running) return;
        if (!view.isConnected) {
            stop();
            return;
        }
        if (busy) {
            timer = setTimeout(tick, POLL_MS);
            return;
        }
        busy = true;
        try {
            if (!document.hidden) {
                const sessions = await fetchSessions();
                if (running) {
                    render(sessions);
                    lastSuccess = new Date();
                    errorBox.hidden = true;
                    loading.hidden = true;
                }
            }
        } catch (error) {
            console.warn('[StreamInfo] Abruf fehlgeschlagen', error?.status || error?.message || error);
            if (running) {
                const lang = language();
                applyStaticTexts(lang);
                errorBox.textContent = translate(lang, 'error')
                    + (lastSuccess ? ` ${translate(lang, 'staleSince', { time: lastSuccess.toLocaleTimeString(LOCALES[lang]) })}` : '');
                errorBox.hidden = false;
                loading.hidden = true;
            }
        } finally {
            busy = false;
        }
        if (running && !timer) timer = setTimeout(tick, POLL_MS);
    }

    function start() {
        applyStaticTexts(language());
        if (running) return;
        running = true;
        tick();
    }

    function stop() {
        running = false;
        clearTimeout(timer);
        timer = null;
        playMemory.clear(); // nach einer Pause der Abfragen nichts Altes als bestätigt ansehen
    }

    view.addEventListener('viewshow', start);
    view.addEventListener('viewhide', stop);
    view.addEventListener('viewdestroy', stop);
}
