// @zporskie/z-baileys by ZporSkie
// Tipe pesan & protocol: Poll, Quiz, Location, LiveLocation, Contact, React,
// Edit, Forward, Album, Event, Pin, Keep, Status, Product.

const buildVcard = ({ name, number, organization }) => {
    const digits = String(number).replace(/[^0-9]/g, '');
    const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:${name || 'Kontak'}`,
        `TEL;type=CELL;type=VOICE;waid=${digits}:+${digits}`
    ];
    if (organization) {
        lines.push(`ORG:${organization}`);
    }
    lines.push('END:VCARD');
    return lines.join('\n');
};

export function attachProtocol(sock) {
    sock.Poll = (jid, opts = {}) => sock.sendMessage(jid, {
        poll: {
            name: opts.name,
            values: opts.values || opts.options,
            selectableCount: opts.selectableCount ?? 1,
            canAddOption: opts.canAddOption ?? false,
            hideVoter: opts.hideVoter ?? false,
            toAnnouncementGroup: opts.toAnnouncementGroup ?? false,
            ...(opts.endDate ? { endDate: new Date(opts.endDate) } : {})
        }
    }, opts.extra);

    sock.Quiz = (jid, opts = {}) => sock.sendMessage(jid, {
        poll: {
            name: opts.name,
            values: opts.values,
            selectableCount: 1,
            pollType: 1,
            correctAnswer: opts.correctAnswer,
            hideVoter: opts.hideVoter ?? false
        }
    }, opts.extra);

    sock.Location = (jid, opts = {}) => sock.sendMessage(jid, {
        location: {
            degreesLatitude: opts.latitude,
            degreesLongitude: opts.longitude,
            name: opts.name,
            address: opts.address,
            url: opts.url
        }
    }, opts.extra);

    sock.LiveLocation = (jid, opts = {}) => sock.sendMessage(jid, {
        liveLocation: {
            degreesLatitude: opts.latitude,
            degreesLongitude: opts.longitude,
            accuracyInMeters: opts.accuracyInMeters ?? 10,
            speedInMps: opts.speedInMps ?? 0,
            degreesClockwiseFromMagneticNorth: opts.heading ?? 0,
            caption: opts.caption,
            sequenceNumber: opts.sequenceNumber ?? 0
        }
    }, opts.extra);

    sock.Contact = (jid, opts = {}, extra = {}) => sock.sendMessage(jid, {
        contacts: {
            displayName: opts.name || 'Kontak',
            contacts: [{
                displayName: opts.name || 'Kontak',
                vcard: buildVcard(opts)
            }]
        }
    }, extra);

    sock.Contacts = (jid, list = [], extra = {}) => sock.sendMessage(jid, {
        contacts: {
            displayName: list.length === 1 ? list[0].name : `Kontak (${list.length})`,
            contacts: list.map(item => ({
                displayName: item.name || 'Kontak',
                vcard: buildVcard(item)
            }))
        }
    }, extra);

    sock.React = (jid, key, emoji = '👍') => sock.sendMessage(jid, {
        react: { key, text: emoji }
    });

    sock.Edit = (jid, key, content) => sock.sendMessage(jid, content, { edit: key });

    sock.Forward = (jid, message, force = false) => sock.sendMessage(jid, { forward: message, force });

    sock.Album = (jid, items = [], extra = {}) => sock.sendMessage(jid, {
        album: items.map(item => (item.image || item.video
            ? item
            : { image: item.url ?? item, caption: item.caption }))
    }, extra);

    sock.Event = (jid, opts = {}) => sock.sendMessage(jid, {
        event: {
            name: opts.name,
            description: opts.description,
            startDate: new Date(opts.startDate),
            ...(opts.endDate ? { endDate: new Date(opts.endDate) } : {}),
            location: opts.location,
            extraGuestsAllowed: opts.extraGuestsAllowed ?? 0,
            isCancelled: opts.isCancelled ?? false,
            ...(opts.call ? { call: opts.call } : {})
        }
    }, opts.extra);

    sock.Pin = (jid, key, seconds = 86400) => sock.sendMessage(jid, {
        pin: key,
        type: 1,
        time: seconds
    });

    sock.Unpin = (jid, key) => sock.sendMessage(jid, {
        pin: key,
        type: 2
    });

    sock.Keep = (jid, key) => sock.sendMessage(jid, {
        keep: key,
        type: 1
    });

    sock.Unkeep = (jid, key) => sock.sendMessage(jid, {
        keep: key,
        type: 2
    });

    sock.Status = (content, to = 'all', extra = {}) => {
        if (to === 'all') {
            return sock.sendMessage('status@broadcast', content, extra);
        }
        return sock.sendMessage([].concat(to), content, { delayMs: 3000, ...extra });
    };

    sock.Product = (jid, opts = {}) => sock.sendMessage(jid, {
        product: {
            productImageId: opts.productImageId,
            productId: opts.productId,
            title: opts.title,
            description: opts.description,
            retailPrice: opts.price ? {
                currencyCode: opts.currency || 'IDR',
                amount1000: Math.round(opts.price * 1000)
            } : undefined,
            url: opts.url,
            productImageCount: opts.imageCount ?? 1
        },
        ...(opts.businessOwnerJid ? { businessOwnerJid: opts.businessOwnerJid } : {})
    }, opts.extra);
}
