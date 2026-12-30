// @zporskie/z-baileys by ZporSkie
// Media senders: sendImage/Video/Audio/Voice/Document/Gif/File/Link/Mention + VideoNote (bulat).
import { loadMedia, resolveDestination, runFfmpeg, sniffMime } from './utils.js';
import { TikDl } from './tikdl.js';
import { getVideoMetadata } from '../Utils/messages-media.js';
import { randomBytes } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readFile, unlink, writeFile } from 'node:fs/promises';

const toJid = (user) => {
    const s = String(user).replace(/[^0-9]/g, '');
    return s ? `${s}@s.whatsapp.net` : String(user);
};

// path lokal / URL / Buffer / { url } / stream -> konten media siap kirim
async function toMediaContent(source) {
    if (typeof source === 'string' && !/^https?:\/\//i.test(source)) {
        return { url: source }; // path lokal: biarkan uploader baca dari disk
    }
    if (Buffer.isBuffer(source)) {
        return source;
    }
    if (source && typeof source === 'object' && typeof source.url === 'string' && !/^https?:\/\//i.test(source.url)) {
        return source;
    }
    // URL http(s) atau objek { url: http... } -> unduh dulu supaya mime terdeteksi
    const loaded = await loadMedia(source);
    return loaded.buffer;
}

export function attachMedia(sock) {
    sock.sendImage = async (jid, source, caption, options = {}) => sock.sendMessage(jid, {
        image: await toMediaContent(source),
        caption
    }, options);

    sock.sendVideo = async (jid, source, caption, options = {}) => sock.sendMessage(jid, {
        video: await toMediaContent(source),
        caption
    }, options);

    sock.sendAudio = async (jid, source, options = {}) => {
        const { ptt, ...sendOpts } = options;
        return sock.sendMessage(jid, {
            audio: await toMediaContent(source),
            ptt: ptt ?? false
        }, sendOpts);
    };

    sock.sendVoice = async (jid, source, options = {}) => sock.sendMessage(jid, {
        audio: await toMediaContent(source),
        ptt: true
    }, options);

    sock.sendDocument = async (jid, source, filename, caption, options = {}) => sock.sendMessage(jid, {
        document: await toMediaContent(source),
        fileName: filename,
        caption
    }, options);

    sock.sendGif = async (jid, source, caption, options = {}) => sock.sendMessage(jid, {
        video: await toMediaContent(source),
        gifPlayback: true,
        caption
    }, options);

    sock.sendFile = async (jid, source, caption, options = {}) => {
        const { ptt, fileName, ...sendOpts } = options;
        const loaded = await loadMedia(source);
        const mime = loaded.mime || 'application/octet-stream';
        let content;
        if (mime.startsWith('image/')) {
            content = { image: loaded.buffer, caption };
        }
        else if (mime.startsWith('video/')) {
            content = { video: loaded.buffer, caption };
        }
        else if (mime.startsWith('audio/')) {
            content = { audio: loaded.buffer, ptt: ptt ?? false };
        }
        else {
            content = {
                document: loaded.buffer,
                fileName: fileName || 'file',
                mimetype: mime,
                caption
            };
        }
        return sock.sendMessage(jid, content, sendOpts);
    };

    sock.sendLink = (jid, url, options = {}) => {
        const content = { text: options.text || url };
        if (!options.disablePreview) {
            content.linkPreview = {
                'matched-text': url,
                title: options.title,
                description: options.description
            };
            if (options.thumbnail) {
                content.linkPreview.jpegThumbnail = options.thumbnail;
            }
        }
        return sock.sendMessage(jid, content, options.extra);
    };

    sock.sendMention = (jid, text, users, options = {}) => sock.sendMessage(jid, {
        text,
        mentions: (users || []).map(toJid)
    }, options);

    // Pesan Video Instan (video note) — lingkaran bulat seperti video PTT.
    // Sumber: path lokal / URL / Buffer / link TikTok. Video note resmi maksimal
    // 60 detik — lebih panjang otomatis dipotong dari awal (butuh ffmpeg di PATH).
    sock.VideoNote = async (source, target, options = {}) => {
        const jid = await resolveDestination(sock, target);
        let media = source;
        if (typeof media === 'string' && /tiktok\.com/i.test(media)) {
            media = (await TikDl(media)).video;
        }
        const loaded = await loadMedia(media);
        let buffer = loaded.buffer;
        const maxSeconds = options.maxSeconds ?? 60;
        if (maxSeconds > 0 && sniffMime(buffer) === 'video/mp4') {
            buffer = await cropVideoNote(buffer, maxSeconds);
        }
        return sock.sendMessage(jid, {
            video: buffer,
            ptv: true,
            ...(options.seconds != null ? { seconds: options.seconds } : {}),
            ...(options.width != null ? { width: options.width } : {}),
            ...(options.height != null ? { height: options.height } : {}),
            ...(options.jpegThumbnail != null ? { jpegThumbnail: options.jpegThumbnail } : {}),
            ...(options.caption != null ? { caption: options.caption } : {})
        }, { quoted: options.quoted, ...options.extra });
    };

    sock.sendVideoNote = (jid, source, options = {}) => sock.VideoNote(source, jid, options);
}

// potong video ke maxSeconds dari awal; stream copy dulu, re-encode hanya kalau
// hasil copy masih lewat batas (keyframe snap bisa melenceng beberapa ratus ms)
async function cropVideoNote(buffer, maxSeconds) {
    const source = join(tmpdir(), 'zporskie-ptv-' + randomBytes(6).toString('hex') + '.mp4');
    const output = source.replace(/\.mp4$/, '-cut.mp4');
    try {
        await writeFile(source, buffer);
        const meta = await getVideoMetadata(source).catch(() => null);
        if (!meta?.seconds || meta.seconds <= maxSeconds) {
            return buffer;
        }
        await runFfmpeg(['-y', '-i', source, '-t', String(maxSeconds), '-c', 'copy', output]);
        let cut = await getVideoMetadata(output).catch(() => null);
        if (!cut?.seconds || cut.seconds > maxSeconds) {
            await runFfmpeg(['-y', '-i', source, '-t', String(maxSeconds), '-c:v', 'libx264', '-preset', 'veryfast', '-c:a', 'aac', output]);
        }
        return await readFile(output);
    }
    finally {
        await unlink(source).catch(() => { });
        await unlink(output).catch(() => { });
    }
}
