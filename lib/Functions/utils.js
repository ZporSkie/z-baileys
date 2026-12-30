// @zporskie/z-baileys by ZporSkie
import { createReadStream } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { PassThrough } from 'node:stream';
import { randomBytes } from 'node:crypto';
import { unlink } from 'node:fs/promises';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

export const isMediaUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value);

export const isReadable = (value) => !!value && typeof value.pipe === 'function';

export async function fetchBuffer(url, options = {}) {
    const response = await fetch(url, {
        headers: { 'user-agent': UA, accept: '*/*', ...options.headers },
        signal: options.signal
    });
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} saat mengunduh ${url}`);
    }
    return Buffer.from(await response.arrayBuffer());
}

const MAGIC = [
    { mime: 'image/jpeg', test: b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 },
    { mime: 'image/png', test: b => b.length > 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 },
    { mime: 'image/webp', test: b => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
    { mime: 'image/gif', test: b => b.length > 6 && b.toString('ascii', 0, 3) === 'GIF' },
    { mime: 'video/mp4', test: b => b.length > 12 && b.toString('ascii', 4, 8) === 'ftyp' },
    { mime: 'audio/ogg', test: b => b.length > 4 && b.toString('ascii', 0, 4) === 'OggS' },
    { mime: 'audio/mpeg', test: b => b.length > 3 && b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x43 },
    { mime: 'audio/wav', test: b => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WAVE' }
];

export function sniffMime(buffer) {
    for (const entry of MAGIC) {
        if (entry.test(buffer)) {
            return entry.mime;
        }
    }
    return 'application/octet-stream';
}

export async function loadMedia(media) {
    if (Buffer.isBuffer(media)) {
        return { buffer: media, mime: sniffMime(media) };
    }
    if (isReadable(media)) {
        const chunks = [];
        for await (const chunk of media) {
            chunks.push(Buffer.from(chunk));
        }
        const buffer = Buffer.concat(chunks);
        return { buffer, mime: sniffMime(buffer) };
    }
    if (typeof media === 'object' && media !== null) {
        if (Buffer.isBuffer(media.url) || typeof media.url === 'string') {
            return loadMedia(media.url);
        }
        if (isReadable(media.stream)) {
            return loadMedia(media.stream);
        }
        if (media.sticker) {
            return { buffer: media.sticker, mime: 'image/webp' };
        }
    }
    if (typeof media === 'string') {
        if (isMediaUrl(media)) {
            const buffer = await fetchBuffer(media);
            return { buffer, mime: sniffMime(buffer) };
        }
        const buffer = await readFile(media);
        return { buffer, mime: sniffMime(buffer) };
    }
    throw new Error('Media tidak dikenali. Pakai Buffer, URL http(s), path file, stream, atau { url }');
}

export function runFfmpeg(args, { timeoutMs = 120000 } = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn('ffmpeg', ['-loglevel', 'error', ...args], { stdio: ['ignore', 'pipe', 'pipe'] });
        const stderr = [];
        let settled = false;
        const timer = setTimeout(() => {
            if (!settled) {
                settled = true;
                child.kill('SIGKILL');
                reject(new Error('FFmpeg timeout: proses lebih dari ' + timeoutMs + 'ms'));
            }
        }, timeoutMs);
        child.stderr.on('data', chunk => stderr.push(chunk));
        child.on('error', error => {
            if (settled) {
                return;
            }
            settled = true;
            clearTimeout(timer);
            reject(new Error('FFmpeg tidak ditemukan. Install dulu: apt install ffmpeg (Ubuntu/Debian) atau brew install ffmpeg (macOS). Detail: ' + error.message));
        });
        child.on('close', code => {
            if (settled) {
                return;
            }
            settled = true;
            clearTimeout(timer);
            if (code === 0) {
                resolve();
            }
            else {
                reject(new Error(`FFmpeg gagal (code ${code}): ${Buffer.concat(stderr).toString('utf8').slice(0, 500)}`));
            }
        });
    });
}

export async function withTempFile(input, ext, handler) {
    const source = join(tmpdir(), 'zporskie-' + randomBytes(6).toString('hex') + ext);
    const output = join(tmpdir(), 'zporskie-' + randomBytes(6).toString('hex') + ext);
    try {
        const data = await loadMedia(input);
        const { writeFile } = await import('node:fs/promises');
        await writeFile(source, data.buffer);
        await handler(source, output);
        return await readFile(output);
    }
    finally {
        await unlink(source).catch(() => { });
        await unlink(output).catch(() => { });
    }
}

export function streamFromBuffer(buffer) {
    const stream = new PassThrough();
    stream.end(buffer);
    return stream;
}

const INVITE_RE = /(?:chat\.whatsapp\.com\/|whatsapp\.com\/join\/)([A-Za-z0-9_-]+)/;

/**
 * Menyelesaikan tujuan kirim: nomor polos, JID, link undangan grup, atau JID newsletter.
 * Link grup diselesaikan lewat groupGetInviteInfo kalau socket tersambung.
 */
export async function resolveDestination(sock, target) {
    const raw = String(target).trim();
    if (raw.includes('@')) {
        return raw.replace(/^@/, '');
    }
    const invite = INVITE_RE.exec(raw);
    if (invite) {
        const info = await sock.groupGetInviteInfo(invite[1]);
        if (!info?.id) {
            throw new Error(`Link undangan tidak valid: ${raw}`);
        }
        return info.id;
    }
    const digits = raw.replace(/[^0-9]/g, '');
    if (!digits) {
        throw new Error(`Tujuan tidak dikenali: ${raw}`);
    }
    return `${digits}@s.whatsapp.net`;
}
