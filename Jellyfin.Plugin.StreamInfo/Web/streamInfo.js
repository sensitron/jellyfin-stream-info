// Stream-Info: reine Logik als benannte Exporte (node --test), Seiten-Controller als Default-Export.
// Feldableitungen und Wortlaut folgen dem "Wiedergabe-Informationen"-Overlay von jellyfin-web
// (components/playerstats) bzw. dessen strings/de.json.

const POLL_MS = 3000;
const TIMEOUT_MS = 10000;
const TICKS_PER_SECOND = 1e7;

// Alle Werte von MediaBrowser.Model.Session.TranscodeReason (12.4).
export const REASONS = {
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
};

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

export function formatBitrate(bitrate) {
    if (!positive(bitrate)) return '';
    return bitrate > 1000000 ? `${(bitrate / 1000000).toFixed(1)} Mbps` : `${Math.floor(bitrate / 1000)} Kbps`;
}

export function formatSize(bytes) {
    if (!positive(bytes)) return '';
    const exponent = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / 1024 ** exponent).toFixed(1)} ${exponent ? `${'KMGTP'[exponent - 1]}iB` : 'Bytes'}`;
}

export function formatDuration(seconds) {
    if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return '';
    const total = Math.floor(seconds);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = String(total % 60).padStart(2, '0');
    return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}

export function languageName(code) {
    if (!code || code === 'und') return '';
    try {
        const names = new Intl.DisplayNames(['de'], { type: 'language', fallback: 'none' });
        return names.of(LANGUAGE_ALIASES[code] || code) || code;
    } catch {
        return code;
    }
}

export function reasonTexts(reasons) {
    const list = Array.isArray(reasons) ? reasons : String(reasons || '').split(',');
    return list.map((r) => String(r).trim()).filter((r) => r && r !== '0').map((r) => REASONS[r] || r);
}

export function hardwareText(type) {
    if (!type || type === 'none') return 'Prozessor';
    return `Grafikeinheit (${HARDWARE[type] || type})`;
}

export function videoRangeText(stream) {
    if (!stream) return '';
    if (stream.VideoDoViTitle) return stream.VideoDoViTitle;
    const type = stream.VideoRangeType;
    if (type && type.startsWith('DOVI')) {
        return stream.DvProfile != null ? `Dolby Vision Profil ${stream.DvProfile}` : 'Dolby Vision';
    }
    if (type === 'HDR10Plus') return 'HDR10+';
    if (type && type !== 'Unknown') return type;
    return stream.VideoRange && stream.VideoRange !== 'Unknown' ? stream.VideoRange : '';
}

/**
 * Was passiert wirklich? PlayMethod meldet der Client, TranscodingInfo der FFmpeg-Lauf des Servers.
 * Der Server verwirft TranscodingInfo bei jeder Meldung ungleich "Transcode"; bei "DirectPlay"
 * ist ein noch vorhandener Eintrag ein Nachläufer. Audiotitel haben kein Video, dort ist
 * IsVideoDirect immer false.
 */
export function playMethod(session, hasVideo) {
    const method = session.PlayState?.PlayMethod;
    const info = session.TranscodingInfo;
    if (method === 'DirectPlay') return { kind: 'direct', label: 'Direct Play' };
    if (info) {
        if (hasVideo && !info.IsVideoDirect) return { kind: 'video', label: 'Transkodierung' };
        if (!info.IsAudioDirect) return { kind: 'audio', label: 'Audio-Transkodierung' };
        return { kind: 'remux', label: 'Remuxen' };
    }
    if (method === 'DirectStream') return { kind: 'remux', label: 'Remuxen' };
    if (method === 'Transcode') return { kind: 'pending', label: 'Serververarbeitung' };
    return { kind: 'unknown', label: 'Unbekannt' };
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

function videoRow(video, info, kind) {
    if (!video) return '';
    const sourceRange = videoRangeText(video);
    const source = join([upper(video.Codec), resolution(video.Width, video.Height), sourceRange], ' ');
    if (kind === 'direct') return source;
    if (kind === 'video') {
        // Der Server meldet den Dynamikumfang der Ausgabe nicht; sicher ist nur SDR bleibt SDR.
        const range = video.VideoRange === 'SDR' ? 'SDR' : '';
        const target = join([upper(info.VideoCodec), resolution(info.Width, info.Height), range], ' ');
        return target ? `${source} → ${target}` : source;
    }
    return kind === 'remux' || kind === 'audio' ? `${source} → kopiert` : source;
}

function channels(count) {
    return positive(count) ? `${count} Ch` : '';
}

function audioRow(audio, info, kind) {
    if (!audio.stream) return '';
    const stream = audio.stream;
    const source = join([languageName(stream.Language), join([upper(stream.Codec), stream.Profile, channels(stream.Channels)], ' ')], ': ')
        + (audio.assumed ? ' (Spur angenommen)' : '');
    if (kind === 'direct' || !info) return source;
    if (info.IsAudioDirect) return `${source} → kopiert`;
    const target = join([upper(info.AudioCodec), channels(info.AudioChannels)], ' ');
    return target ? `${source} → ${target}` : source;
}

function subtitleRow(streams, index) {
    if (index == null || index < 0) return '';
    const stream = streams.find((s) => s.Type === 'Subtitle' && s.Index === index);
    if (!stream) return '';
    return join([languageName(stream.Language) || 'Unbekannte Sprache', upper(stream.Codec)]);
}

// Die Ausgabe-Bitrate zählt nur beim Neukodieren des Videos (wie im Overlay). Bei kopiertem
// Video ist TranscodingInfo.Bitrate eine Obergrenze aus der Anfrage und liegt oft über der Datei.
function targetCodecs(info, hasVideo, kind) {
    const codec = (name, direct) => (name ? upper(name) + (direct ? ' (direct)' : '') : '');
    return join([
        hasVideo ? codec(info.VideoCodec, info.IsVideoDirect) : '',
        codec(info.AudioCodec, info.IsAudioDirect),
        channels(info.AudioChannels),
        kind === 'video' ? formatBitrate(info.Bitrate) : ''
    ]);
}

/** Nennbitrate der Datei, beim Neukodieren zusätzlich die Zielvorgabe. */
function bitrateRow(source, video, info, kind) {
    const file = join([
        formatBitrate(source.bitrate) && `Datei ${formatBitrate(source.bitrate)}`,
        formatBitrate(video?.BitRate) && `Video ${formatBitrate(video.BitRate)}`
    ]);
    if (kind === 'video') {
        const target = formatBitrate(info?.Bitrate);
        return join([file, target && `Ziel ${target}`], ' → ');
    }
    if (!file) return '';
    const notes = {
        direct: 'gilt unverändert für die Wiedergabe',
        remux: 'Bild und Ton unverändert',
        audio: 'Bild unverändert'
    };
    return notes[kind] ? `${file} (${notes[kind]})` : file;
}

/** Fortschritt, Geschwindigkeit und Vorsprung des FFmpeg-Laufs. */
export function progress(info, video, kind, positionSeconds, durationSeconds) {
    const percent = info.CompletionPercentage;
    const hasPercent = positive(percent) && percent <= 100.5;
    let lead = null;
    if (hasPercent && positive(durationSeconds) && typeof positionSeconds === 'number') {
        const seconds = (Math.min(percent, 100) / 100) * durationSeconds - positionSeconds;
        if (seconds >= 0) lead = seconds;
    }
    const parts = hasPercent ? [`${Math.min(percent, 100).toFixed(1)}%`] : [];
    let slow = false;
    const fps = info.Framerate;
    // fps ist nur beim Neukodieren des Videos aussagekräftig.
    if (kind === 'video' && positive(fps)) {
        const original = video?.ReferenceFrameRate || video?.RealFrameRate || video?.AverageFrameRate;
        const rounded = Number(fps.toFixed(1));
        parts.push(positive(original) ? `${rounded} fps (${(fps / original).toFixed(2)}x)` : `${rounded} fps`);
        // Bei großem Vorsprung bremst der Server FFmpeg absichtlich; dann keine Warnung.
        slow = positive(original) && fps < original * 0.99 && !(lead >= 60) && !(percent >= 99.5);
    }
    return { text: parts.join(' / '), slow, lead };
}

/** Komplettes Anzeigemodell einer Karte. Fehlende Werte erzeugen keine Zeile. */
export function buildCard(session, item) {
    const nowPlaying = session.NowPlayingItem;
    const state = session.PlayState || {};
    const source = pickSource(session, item);
    const video = source.streams.find((s) => s.Type === 'Video');
    const audio = selectedAudio(source.streams, state.AudioStreamIndex);
    const method = playMethod(session, Boolean(video) || nowPlaying.MediaType === 'Video');
    const info = method.kind === 'direct' ? null : session.TranscodingInfo;

    const position = typeof state.PositionTicks === 'number' ? state.PositionTicks / TICKS_PER_SECOND : null;
    const duration = positive(nowPlaying.RunTimeTicks) ? nowPlaying.RunTimeTicks / TICKS_PER_SECOND : null;

    const essentials = [
        row('Video', videoRow(video, info, method.kind)),
        row('Audio', audioRow(audio, info, method.kind)),
        row('Untertitel', subtitleRow(source.streams, state.SubtitleStreamIndex))
    ];
    essentials.push(row('Bitrate', bitrateRow(source, video, info, method.kind)));

    const transcode = [];
    if (info) {
        const done = progress(info, video, method.kind, position, duration);
        transcode.push(
            row('Zielcodecs', targetCodecs(info, Boolean(video), method.kind)),
            row(method.kind === 'video' ? 'Fortschritt / Geschwindigkeit' : 'Fortschritt', done.text, done.slow),
            row('Vorsprung', done.lead === null ? '' : `${formatDuration(done.lead)} vor der Wiedergabe`),
            row('Hardware', method.kind === 'video' ? hardwareText(info.HardwareAccelerationType) : ''),
            row('Gründe', reasonTexts(info.TranscodeReasons).join('\n'))
        );
    }

    const original = [
        row('Container', join([source.container, formatSize(source.size), formatBitrate(source.bitrate)])),
        row('Video Attribute', video && join([
            formatBitrate(video.BitRate),
            positive(video.AverageFrameRate || video.RealFrameRate) ? `${(video.AverageFrameRate || video.RealFrameRate).toFixed(2)} fps` : ''
        ])),
        row('Audio Attribute', audio.stream && formatBitrate(audio.stream.BitRate))
    ];

    const details = [];
    if (video) {
        details.push(
            row('Video Profil', join([video.Profile, positive(video.Level) ? `Lv ${video.Level}` : ''])),
            row('Video Bittiefe', join([positive(video.BitDepth) ? `${video.BitDepth} Bit` : '', video.PixelFormat,
                video.VideoRangeType === 'Unknown' ? '' : video.VideoRangeType])),
            row('Video Farben', join([
                video.ColorSpace ? `${video.ColorSpace}(m)` : '',
                video.ColorPrimaries ? `${video.ColorPrimaries}(p)` : '',
                video.ColorTransfer ? `${video.ColorTransfer}(t)` : ''
            ]))
        );
    }
    if (audio.stream) {
        details.push(row('Audio Details', join([
            positive(audio.stream.SampleRate) ? `${audio.stream.SampleRate} Hz` : '',
            positive(audio.stream.BitDepth) ? `${audio.stream.BitDepth} Bit` : '',
            audio.stream.ChannelLayout
        ])));
    }

    let note = '';
    if (method.kind === 'pending') note = 'Noch keine FFmpeg-Daten vom Server – kann Remux oder Transkodierung sein.';
    if (method.kind === 'remux' && !info) note = 'Laut Meldung des Geräts; der Server meldet keinen FFmpeg-Lauf.';
    if ((method.kind === 'remux' || method.kind === 'audio') && video?.VideoRangeType?.startsWith('DOVI')) {
        note = 'Beim Kopieren kann der Server Dolby-Vision-Metadaten entfernen; das wird nicht gemeldet.';
    }

    const headings = { remux: 'Remux-Information', audio: 'Direct Streaming-Informationen' };

    return {
        key: session.Id,
        device: session.DeviceName || 'Unbekanntes Gerät',
        badge: method,
        client: join([join([session.Client, session.ApplicationVersion], ' '), session.UserName, session.RemoteEndPoint], ' · '),
        title: titleText(nowPlaying),
        time: join([
            join([position === null ? '' : formatDuration(position), duration === null ? '' : formatDuration(duration)], ' / '),
            state.IsPaused ? 'Pausiert' : ''
        ], ' · '),
        essentials: essentials.filter(Boolean),
        groups: [
            { name: headings[method.kind] || 'Transkodierungsinfo', rows: transcode.filter(Boolean) },
            { name: 'Original Medium-Information', rows: original.filter(Boolean) }
        ].filter((g) => g.rows.length),
        details: details.filter(Boolean),
        note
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
    details.append(element('summary', '', 'Details'), content);
    node.append(body, details);
    return { node, body, details, content };
}

// Das <details>-Element bleibt je Sitzung erhalten, damit es beim Aktualisieren offen bleibt.
function updateCardNode(card, model) {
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
    let timer = null;
    let running = false;
    let busy = false;
    let lastSuccess = null;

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
        const active = activeSessions(sessions);
        const seen = new Set();
        active.forEach((session, position) => {
            const model = buildCard(session, loadItem(session.NowPlayingItem.Id));
            let card = cards.get(model.key);
            if (!card) {
                card = createCardNode();
                cards.set(model.key, card);
            }
            updateCardNode(card, model);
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
                new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('Zeitüberschreitung')), TIMEOUT_MS); })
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
                errorBox.textContent = 'Die Sitzungen konnten nicht abgerufen werden. Neuer Versuch läuft.'
                    + (lastSuccess ? ` Angezeigt wird der Stand von ${lastSuccess.toLocaleTimeString('de-DE')}.` : '');
                errorBox.hidden = false;
                loading.hidden = true;
            }
        } finally {
            busy = false;
        }
        if (running && !timer) timer = setTimeout(tick, POLL_MS);
    }

    function start() {
        if (running) return;
        running = true;
        tick();
    }

    function stop() {
        running = false;
        clearTimeout(timer);
        timer = null;
    }

    view.addEventListener('viewshow', start);
    view.addEventListener('viewhide', stop);
    view.addEventListener('viewdestroy', stop);
}
