// @zporskie/z-baileys by ZporSkie
// EXIF WebP: tanam packname + author di dalam file sticker
const ASCII_PREFIX = 'ASCII\u0000\u0000\u0000';

function encodeTiffExif(json) {
    const value = Buffer.from(ASCII_PREFIX + json, 'utf8');
    const header = Buffer.alloc(8);
    header.write('II', 0, 'latin1');
    header.writeUInt16LE(0x2a, 2);
    header.writeUInt32LE(8, 4);
    const entry = Buffer.alloc(12);
    entry.writeUInt16LE(0x9286, 0);
    entry.writeUInt16LE(7, 2);
    entry.writeUInt32LE(value.length, 4);
    entry.writeUInt32LE(26, 8);
    const nextIfd = Buffer.alloc(4);
    return Buffer.concat([header, Buffer.from([0x01, 0x00]), entry, nextIfd, value]);
}

function webpChunk(name, data) {
    const head = Buffer.alloc(8);
    head.write(name, 0, 'latin1');
    head.writeUInt32LE(data.length, 4);
    const pad = data.length % 2 ? Buffer.alloc(1) : Buffer.alloc(0);
    return Buffer.concat([head, data, pad]);
}

export function addExifToWebp(webp, options = {}) {
    const payload = {
        'sticker-pack-id': options['sticker-pack-id'] || 'zporskie',
        'sticker-pack-name': options.pack || options['sticker-pack-name'] || 'ZporSkie',
        'sticker-pack-publisher': options.author || options['sticker-pack-publisher'] || 'ZporSkie',
        emojis: options.emojis || []
    };
    const exif = webpChunk('EXIF', encodeTiffExif(JSON.stringify(payload)));
    if (webp.length < 12 || webp.toString('ascii', 0, 4) !== 'RIFF' || webp.toString('ascii', 8, 12) !== 'WEBP') {
        throw new Error('File bukan WebP yang valid');
    }
    const oldSize = webp.readUInt32LE(4);
    return Buffer.concat([
        webp.slice(0, 4),
        (() => {
            const size = Buffer.alloc(4);
            size.writeUInt32LE(oldSize + exif.length, 0);
            return size;
        })(),
        webp.slice(8),
        exif
    ]);
}
