// @zporskie/z-baileys by ZporSkie
// Private Chat: send, read, typing, presence
export function attachChat(sock) {
    sock.Chat = {
        send: (jid, content, options) => sock.sendMessage(jid, content, options),
        read: input => {
            const messages = Array.isArray(input) ? input : [input];
            const keys = messages.map(m => m?.key).filter(k => !!k?.id);
            if (!keys.length) {
                throw new Error('Chat.read butuh pesan (message) yang punya key');
            }
            return sock.readMessages(keys);
        },
        typing: jid => sock.sendPresenceUpdate('composing', jid),
        stopTyping: jid => sock.sendPresenceUpdate('paused', jid),
        recording: jid => sock.sendPresenceUpdate('recording', jid),
        stopRecording: jid => sock.sendPresenceUpdate('paused', jid),
        presence: (jid, type) => sock.sendPresenceUpdate(type, jid),
        profilePicture: (jid, type = 'image') => sock.profilePictureUrl(jid, type),
        block: jid => sock.updateBlockStatus(jid, 'block'),
        unblock: jid => sock.updateBlockStatus(jid, 'unblock'),
        delete: key => sock.sendMessage(key.remoteJid, { delete: key })
    };
}
