// @zporskie/z-baileys by ZporSkie
// View Once (RVO) & Ephemeral helpers
import { normalizeMessageContent } from '../Utils/index.js';
import { downloadContentFromMessage } from '../Utils/messages-media.js';

export function getViewOnceContent(message) {
    const content = normalizeMessageContent(message?.message);
    const wrapper = content?.viewOnceMessageV2Extension || content?.viewOnceMessageV2 || content?.viewOnceMessage;
    if (!wrapper?.message) {
        return null;
    }
    const inner = normalizeMessageContent(wrapper.message);
    const type = inner ? Object.keys(inner).find(k => k.endsWith('Message')) : null;
    if (!type) {
        return null;
    }
    return { message: inner, type: type.replace(/Message$/, '') };
}

export async function downloadViewOnceMedia(message) {
    const found = getViewOnceContent(message);
    if (!found) {
        throw new Error('Pesan ini bukan view once');
    }
    const media = found.message[found.type + 'Message'];
    const stream = await downloadContentFromMessage(media, found.type);
    const chunks = [];
    for await (const chunk of stream) {
        chunks.push(Buffer.from(chunk));
    }
    return { buffer: Buffer.concat(chunks), type: found.type, mimetype: media.mimetype };
}

export function attachRvo(sock) {
    sock.ViewOnce = {
        info: message => getViewOnceContent(message),
        download: message => downloadViewOnceMedia(message),
        send: (jid, content, options = {}) => sock.sendMessage(jid, { ...content, viewOnceV2: true }, options),
        sendExtension: (jid, content, options = {}) => sock.sendMessage(jid, { ...content, viewOnceV2Extension: true }, options),
        resend: async (jid, quotedMessage, options = {}) => {
            const found = getViewOnceContent(quotedMessage);
            if (!found) {
                throw new Error('Pesan ini bukan view once');
            }
            const media = found.message[found.type + 'Message'];
            const stream = await downloadContentFromMessage(media, found.type);
            const chunks = [];
            for await (const chunk of stream) {
                chunks.push(Buffer.from(chunk));
            }
            const buffer = Buffer.concat(chunks);
            const map = {
                image: { image: buffer, mimetype: media.mimetype },
                video: { video: buffer, mimetype: media.mimetype },
                audio: { audio: buffer, mimetype: media.mimetype, ptt: !!media.ptt },
                sticker: { sticker: buffer },
                document: { document: buffer, mimetype: media.mimetype, fileName: media.fileName || 'file' }
            };
            const content = map[found.type] || { text: 'Media view once tipe ini belum didukung resend' };
            return sock.sendMessage(jid, content, { quoted: options.quoted, caption: media.caption || options.caption });
        }
    };
    // RVO (read view once): alias praktis — download & kirim ulang media view once.
    sock.RVO = {
        send: sock.ViewOnce.send,
        sendExtension: sock.ViewOnce.sendExtension,
        info: sock.ViewOnce.info,
        download: sock.ViewOnce.download,
        resend: sock.ViewOnce.resend,
        // Balas pesan view once dengan isi yang sudah dibuka:
        // sock.RVO.reply(jid, msgViewOnce) atau sock.RVO.reply(msgViewOnce) (balas ke chat asalnya).
        reply: (target, quotedMessage) => {
            if (typeof target !== 'string' && target?.key) {
                return sock.ViewOnce.resend(target.key.remoteJid, target);
            }
            return sock.ViewOnce.resend(target, quotedMessage);
        }
    };
    sock.Ephemeral = {
        send: (jid, content, options = {}) => sock.sendMessage(jid, { ...content, ephemeral: true }, { ephemeralExpiration: options.expiration || 86400, ...options })
    };
}
