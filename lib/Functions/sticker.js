// @zporskie/z-baileys by ZporSkie
// Sticker engine: image/video/url -> WebP 512x512 + EXIF packname/author (default ZporSkie)
import { ZPORSKIE_PACK, ZPORSKIE_AUTHOR } from '../Defaults/index.js';
import { addExifToWebp } from './exif.js';
import { loadMedia, runFfmpeg, withTempFile } from './utils.js';

const STICKER_SIZE = 512;
const MAX_ANIMATED_SECONDS = 10;
const MAX_INPUT_BYTES = 40 * 1024 * 1024;
const MAX_STICKER_BYTES = 1024 * 1024;

async function loadSharp() {
    try {
        return (await import('sharp')).default;
    }
    catch {
        throw new Error('sharp belum ter-install. Jalankan: npm install sharp');
    }
}

async function imageToStaticWebp(buffer, width, height, quality) {
    const sharp = await loadSharp();
    return sharp(buffer, { animated: false })
        .resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality, effort: 6 })
        .toBuffer();
}

async function imageToAnimatedWebp(buffer, width, height, quality) {
    const sharp = await loadSharp();
    return sharp(buffer, { animated: true })
        .resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .webp({ quality, effort: 6 })
        .toBuffer();
}

function videoToAnimatedWebp(buffer, width, height, quality, fps, maxSeconds) {
    return withTempFile(buffer, '.mp4', (src, out) => runFfmpeg([
        '-i', src,
        '-t', String(maxSeconds),
        '-an',
        '-vf', `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},setsar=1,fps=${fps}`,
        '-c:v', 'libwebp_anim',
        '-lossless', '0',
        '-q:v', String(Math.min(100, Math.max(1, quality))),
        '-f', 'webp',
        out
    ]));
}

function gifToAnimatedWebp(buffer, width, height, quality) {
    return withTempFile(buffer, '.gif', (src, out) => runFfmpeg([
        '-i', src,
        '-t', String(MAX_ANIMATED_SECONDS),
        '-an',
        '-vf', `scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},setsar=1`,
        '-c:v', 'libwebp_anim',
        '-lossless', '0',
        '-q:v', String(Math.min(100, Math.max(1, quality))),
        '-f', 'webp',
        out
    ]));
}

async function audioToOpus(buffer) {
    return withTempFile(buffer, '.bin', (src, out) => runFfmpeg([
        '-i', src,
        '-vn',
        '-map_metadata', '-1',
        '-c:a', 'libopus',
        '-b:a', '64k',
        '-ar', '48000',
        '-ac', '1',
        '-f', 'ogg',
        out
    ]));
}

async function buildSticker(media, options = {}, forceAnimated = false) {
    const { buffer, mime } = await loadMedia(media);
    if (buffer.length > MAX_INPUT_BYTES) {
        throw new Error(`Media terlalu besar (max ${MAX_INPUT_BYTES / 1048576} MB)`);
    }
    const width = options.width || STICKER_SIZE;
    const height = options.height || STICKER_SIZE;
    const quality = options.quality || 85;
    const fps = 15;
    const animated = forceAnimated || mime === 'image/gif';
    let webp;
    if (animated) {
        if (mime === 'video/mp4') {
            webp = await videoToAnimatedWebp(buffer, width, height, 60, fps, MAX_ANIMATED_SECONDS);
            if (webp.length > MAX_STICKER_BYTES) {
                webp = await videoToAnimatedWebp(buffer, width, height, 30, fps, MAX_ANIMATED_SECONDS);
            }
        }
        else if (mime === 'image/gif') {
            webp = await gifToAnimatedWebp(buffer, width, height, quality);
        }
        else {
            try {
                webp = await imageToAnimatedWebp(buffer, width, height, quality);
            }
            catch {
                webp = await videoToAnimatedWebp(buffer, width, height, 60, fps, MAX_ANIMATED_SECONDS);
            }
        }
    }
    else if (mime === 'image/webp') {
        webp = buffer;
    }
    else {
        webp = await imageToStaticWebp(buffer, width, height, quality);
    }
    if (!webp.length) {
        throw new Error('Konversi sticker gagal: hasil kosong');
    }
    if (webp.length > 2 * MAX_STICKER_BYTES) {
        throw new Error(`Sticker terlalu besar (${Math.round(webp.length / 1024)} KB, max ~1 MB). Coba media lebih pendek/kecil.`);
    }
    return addExifToWebp(webp, {
        pack: options.pack || ZPORSKIE_PACK,
        author: options.author || ZPORSKIE_AUTHOR,
        emojis: options.emojis
    });
}

export async function createSticker(media, options = {}) {
    return buildSticker(media, options, false);
}

export async function createStickerGif(media, options = {}) {
    return buildSticker(media, options, true);
}

export async function createStickerAudio(media, audio, options = {}) {
    const { buffer } = await loadMedia(audio);
    const sticker = await buildSticker(media, options, true);
    const sound = await audioToOpus(buffer);
    return { sticker, sound };
}

export function attachSticker(sock) {
    sock.Sticker = (media, options = {}) => createSticker(media, options);
    sock.StickerGif = (media, options = {}) => createStickerGif(media, options);
    sock.StickerAudio = (media, audio, options = {}) => createStickerAudio(media, audio, options);
    sock.sendSticker = async (jid, media, options = {}) => {
        const { quoted, ...stickerOptions } = options;
        const webp = await createSticker(media, stickerOptions);
        return sock.sendMessage(jid, { sticker: webp }, { quoted });
    };
    sock.sendStickerGif = async (jid, media, options = {}) => {
        const { quoted, ...stickerOptions } = options;
        const webp = await createStickerGif(media, stickerOptions);
        return sock.sendMessage(jid, { sticker: webp }, { quoted });
    };
    sock.sendStickerAudio = async (jid, media, audio, options = {}) => {
        const { quoted, ...stickerOptions } = options;
        const built = await createStickerAudio(media, audio, stickerOptions);
        const stickerMsg = await sock.sendMessage(jid, { sticker: built.sticker }, { quoted });
        const soundMsg = await sock.sendMessage(jid, { audio: built.sound, ptt: true, mimetype: 'audio/ogg; codecs=opus' }, { quoted });
        return { sticker: stickerMsg, sound: soundMsg };
    };
}
