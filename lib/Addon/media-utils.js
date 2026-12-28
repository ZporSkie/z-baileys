// @zporskie/z-baileys by ZporSkie
// Deteksi tipe media, file sementara, dan ekstraksi data audio.

import { open as openFile, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const MAGIC_TABLE = [
    { mime: 'image/jpeg', ext: 'jpeg', test: b => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
    { mime: 'image/png', ext: 'png', test: b => b.length > 8 && b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG' },
    { mime: 'image/webp', ext: 'webp', test: b => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP' },
    { mime: 'image/gif', ext: 'gif', test: b => b.length > 6 && b.toString('ascii', 0, 3) === 'GIF' },
    { mime: 'image/bmp', ext: 'bmp', test: b => b.length > 2 && b.toString('ascii', 0, 2) === 'BM' },
    { mime: 'video/mp4', ext: 'mp4', test: b => b.length > 12 && b.toString('ascii', 4, 8) === 'ftyp' },
    { mime: 'video/3gpp', ext: '3gp', test: b => b.length > 12 && b.toString('ascii', 4, 8) === 'ftyp' && b.toString('ascii', 8, 11) === '3gp' },
    { mime: 'video/webm', ext: 'webm', test: b => b.length > 4 && b[0] === 0x1a && b.toString('ascii', 1, 4) === '\x45\xdf\xa3' },
    { mime: 'audio/ogg', ext: 'ogg', test: b => b.length > 4 && b.toString('ascii', 0, 4) === 'OggS' },
    { mime: 'audio/mpeg', ext: 'mp3', test: b => (b.length > 3 && b.toString('ascii', 0, 3) === 'ID3') || (b.length > 2 && b[0] === 0xff && (b[1] & 0xe0) === 0xe0) },
    { mime: 'audio/wav', ext: 'wav', test: b => b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WAVE' },
    { mime: 'audio/flac', ext: 'flac', test: b => b.length > 4 && b.toString('ascii', 0, 4) === 'fLaC' },
    { mime: 'audio/aac', ext: 'aac', test: b => b.length > 2 && b.toString('ascii', 0, 2) === '\xff\xf1' },
    { mime: 'audio/amr', ext: 'amr', test: b => b.length > 6 && b.toString('ascii', 0, 6) === '#!AMR' },
    { mime: 'application/pdf', ext: 'pdf', test: b => b.length > 5 && b.toString('ascii', 0, 5) === '%PDF-' }
];

export const sniffFileType = (buffer) => {
    for (const entry of MAGIC_TABLE) {
        if (entry.test(buffer)) {
            return { mime: entry.mime, ext: entry.ext };
        }
    }
    return { mime: undefined, ext: undefined };
};

export const detectFileType = async (filePath) => {
    const handle = await openFile(filePath, 'r');
    try {
        const probe = Buffer.alloc(64);
        const { bytesRead } = await handle.read(probe, 0, 64, 0);
        return sniffFileType(probe.subarray(0, bytesRead));
    }
    finally {
        await handle.close();
    }
};

export const getFile = async (buffer) => {
    const dir = await mkdtemp(join(tmpdir(), 'zporskie-media-'));
    const filePath = join(dir, 'media');
    await writeFile(filePath, buffer);
    return filePath;
};

const readOggDurationSeconds = (buffer) => {
    let offset = 0;
    let lastGranule = -1;
    while (offset + 27 <= buffer.length) {
        if (buffer.toString('ascii', offset, offset + 4) !== 'OggS') {
            return null;
        }
        const granule = Number(buffer.readBigUInt64LE(offset + 6));
        const segmentCount = buffer.readUInt8(offset + 26);
        let pageLength = 27 + segmentCount;
        for (let i = 0; i < segmentCount; i++) {
            pageLength += buffer.readUInt8(offset + 27 + i);
        }
        if (granule > lastGranule) {
            lastGranule = granule;
        }
        offset += pageLength;
    }
    return lastGranule > 0 ? lastGranule / 48000 : null;
};

const estimateDurationSeconds = (buffer, mime) => {
    const ogg = mime === 'audio/ogg' ? readOggDurationSeconds(buffer) : null;
    if (ogg && ogg > 0) {
        return ogg;
    }
    if (mime === 'audio/wav' && buffer.length > 44) {
        const byteRate = buffer.readUInt32LE(28) || 8000;
        return Math.max(1, Math.round((buffer.length - 44) / byteRate));
    }
    const bitrate = mime === 'audio/mpeg' ? 128000 : mime === 'audio/ogg' ? 24000 : 64000;
    return Math.max(1, Math.round((buffer.length * 8) / bitrate));
};

const buildWaveform = (buffer, buckets = 64) => {
    const step = Math.max(1, Math.floor(buffer.length / buckets));
    const raw = [];
    for (let i = 0; i < buckets; i++) {
        const start = i * step;
        if (start >= buffer.length) {
            raw.push(0);
            continue;
        }
        let peak = 0;
        for (let j = start; j < Math.min(start + step, buffer.length); j += 8) {
            const deviation = Math.abs(buffer[j] - 128);
            if (deviation > peak) {
                peak = deviation;
            }
        }
        raw.push(peak);
    }
    const max = Math.max(1, ...raw);
    return raw.map((value, index) => {
        const smooth = (raw[index - 1] ?? value) + value + (raw[index + 1] ?? value);
        return Math.min(255, Math.round((smooth / 3 / max) * 255));
    });
};

export const getAudioWaveform = async (filePath) => {
    const buffer = await readFile(filePath);
    const { mime } = sniffFileType(buffer.subarray(0, 64));
    return {
        durationSeconds: estimateDurationSeconds(buffer, mime),
        waveform: buildWaveform(buffer)
    };
};

export const detectMediaInfo = async (input) => {
    const buffer = Buffer.isBuffer(input) ? input : await readFile(input);
    const { mime, ext } = sniffFileType(buffer.subarray(0, 64));
    const info = { mime, ext, size: buffer.length };
    if (mime === 'image/png' && buffer.length > 24) {
        info.width = buffer.readUInt32BE(16);
        info.height = buffer.readUInt32BE(20);
    }
    else if (mime === 'image/gif' && buffer.length > 10) {
        info.width = buffer.readUInt16LE(6);
        info.height = buffer.readUInt16LE(8);
    }
    else if (mime === 'image/bmp' && buffer.length > 26) {
        info.width = buffer.readInt32LE(18);
        info.height = Math.abs(buffer.readInt32LE(22));
    }
    return info;
};
