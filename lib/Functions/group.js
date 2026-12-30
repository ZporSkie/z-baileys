// @zporskie/z-baileys by ZporSkie
// Group: wrapper ringkas untuk operasi grup + tema chat (fitur baru WA)
const asArray = jids => (Array.isArray(jids) ? jids : [jids]);

export function attachGroup(sock) {
    sock.Group = {
        create: (subject, participants) => sock.groupCreate(subject, asArray(participants)),
        metadata: jid => sock.groupMetadata(jid),
        update: async (jid, settings) => {
            if (settings.subject !== undefined) {
                await sock.groupUpdateSubject(jid, settings.subject);
            }
            if (settings.description !== undefined) {
                await sock.groupUpdateDescription(jid, settings.description);
            }
            if (settings.announce !== undefined) {
                await sock.groupSettingUpdate(jid, settings.announce ? 'announcement' : 'not_announcement');
            }
            if (settings.restrict !== undefined) {
                await sock.groupSettingUpdate(jid, settings.restrict ? 'locked' : 'unlocked');
            }
            if (settings.ephemeral !== undefined) {
                await sock.groupToggleEphemeral(jid, settings.ephemeral || 0);
            }
            return sock.groupMetadata(jid);
        },
        invite: async jid => `https://chat.whatsapp.com/${await sock.groupInviteCode(jid)}`,
        inviteInfo: code => sock.groupGetInviteInfo(String(code).replace(/https?:\/\/chat\.whatsapp\.com\//, '')),
        join: async link => {
            const code = String(link).replace(/https?:\/\/chat\.whatsapp\.com\//, '');
            const jid = await sock.groupAcceptInvite(code);
            return jid || code;
        },
        revokeInvite: async jid => `https://chat.whatsapp.com/${await sock.groupRevokeInvite(jid)}`,
        add: (jid, participants) => sock.groupParticipantsUpdate(jid, asArray(participants), 'add'),
        kick: (jid, participants) => sock.groupParticipantsUpdate(jid, asArray(participants), 'remove'),
        promote: (jid, participants) => sock.groupParticipantsUpdate(jid, asArray(participants), 'promote'),
        demote: (jid, participants) => sock.groupParticipantsUpdate(jid, asArray(participants), 'demote'),
        leave: jid => sock.groupLeave(jid),
        participants: async jid => (await sock.groupMetadata(jid)).participants,
        admins: async jid => (await sock.groupMetadata(jid)).participants.filter(p => p.admin),
        // Tema chat grup (warna & wallpaper untuk semua anggota) — fitur baru WhatsApp.
        // theme: { colorScheme } | { wallpaper } | keduanya. Hanya admin yang efek
        // kalau info grup dikunci; WA Web tidak menampilkan tema.
        theme: (jid, theme) => sock.sendMessage(jid, { chatTheme: theme }),
        removeTheme: jid => sock.sendMessage(jid, { chatTheme: false }),
        status: (jid, content, options) => sock.sendMessage(jid, content, { groupStatus: true, ...options })
    };
    // Status grup (SW GC): teks/media/poll yang tampil sebagai status untuk anggota grup.
    sock.GroupStatus = (jid, content, options = {}) => sock.sendMessage(jid, content, {
        groupStatus: true,
        ...(options.statusAudience ? { statusAudience: options.statusAudience } : {}),
        ...options
    });
}
