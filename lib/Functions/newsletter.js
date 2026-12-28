// @zporskie/z-baileys by ZporSkie
// Newsletter / Channel: wrapper ringkas di atas fungsi newsletter bawaan
export function attachNewsletter(sock) {
    sock.Newsletter = {
        create: (name, description) => sock.newsletterCreate(name, description),
        follow: jid => sock.newsletterFollow(jid),
        unfollow: jid => sock.newsletterUnfollow(jid),
        send: (jid, content, options) => sock.sendMessage(jid, content, options),
        metadata: jid => sock.newsletterMetadata('jid', jid),
        messages: (jid, count = 20) => sock.newsletterFetchMessages(jid, count, 0, 0),
        react: (jid, serverId, reaction) => sock.newsletterReactMessage(jid, serverId, reaction),
        mute: jid => sock.newsletterMute(jid),
        unmute: jid => sock.newsletterUnmute(jid),
        updateName: (jid, name) => sock.newsletterUpdateName(jid, name),
        updateDescription: (jid, description) => sock.newsletterUpdateDescription(jid, description),
        updatePicture: (jid, image) => sock.newsletterUpdatePicture(jid, image),
        removePicture: jid => sock.newsletterRemovePicture(jid),
        subscribers: jid => sock.newsletterSubscribers(jid),
        subscribed: () => sock.newsletterSubscribed(),
        delete: jid => sock.newsletterDelete(jid)
    };
    sock.Channel = sock.Newsletter;
}
