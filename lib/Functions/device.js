// @zporskie/z-baileys by ZporSkie
// CekDevice & CekNomor: query USync real-time untuk profil perangkat & status nomor.
import { USyncQuery, USyncUser } from '../WAUSync/index.js';
import { isJidGroup, isJidNewsletter, isLidUser, jidNormalizedUser } from '../WABinary/index.js';
import { getDevice } from '../Utils/index.js';

const phoneDigits = (input) => String(input).replace(/[^0-9]/g, '');

const toPhoneJid = (input) => {
    const raw = String(input).trim();
    if (raw.includes('@')) {
        return jidNormalizedUser(raw);
    }
    return `${phoneDigits(raw)}@s.whatsapp.net`;
};

const lidUserOf = (lid) => (lid ? String(lid).split('@')[0].split(':')[0] : null);

const DEVICE_ROLES = id => (id === 0 ? 'phone' : 'companion');

async function queryUserDirectory(sock, phoneJids, { withDevices = true, withStatus = true } = {}) {
    const query = new USyncQuery()
        .withContactProtocol()
        .withLIDProtocol();
    if (withDevices) {
        query.withDeviceProtocol();
    }
    if (withStatus) {
        query.withStatusProtocol();
    }
    for (const jid of phoneJids) {
        if (isLidUser(jid) || isJidGroup(jid) || isJidNewsletter(jid)) {
            continue;
        }
        const user = String(jid).split('@')[0]?.split(':')[0];
        query.withUser(new USyncUser().withPhone(`+${user}`));
    }
    if (query.users.length === 0) {
        return [];
    }
    const result = await sock.executeUSyncQuery(query);
    const list = result?.list || [];
    return phoneJids.map(jid => {
        const found = list.find(u => jidNormalizedUser(String(u.id)) === jidNormalizedUser(jid));
        return { requestedJid: jid, data: found || null };
    });
}

async function readStoredLids(sock, pnUsers) {
    try {
        const stored = await sock.authState.keys.get('lid-mapping', pnUsers);
        return stored || {};
    }
    catch {
        return {};
    }
}

async function checkBusiness(sock, jid) {
    try {
        const profile = await sock.getBusinessProfile(jid);
        return !!(profile && (profile.description || profile.email || profile.address || profile.websites?.length));
    }
    catch {
        return false;
    }
}

// profil bisnis lengkap dari server (email, alamat, deskripsi, website, kategori, jam)
async function fetchBusinessProfile(sock, jid) {
    try {
        const profile = await sock.getBusinessProfile(jid);
        if (!profile || !(profile.description || profile.email || profile.address || profile.websites?.length)) {
            return null;
        }
        return {
            description: profile.description || null,
            email: profile.email || null,
            address: profile.address || null,
            category: profile.categories?.[0] || profile.category || null,
            categories: profile.categories || [],
            websites: profile.websites || [],
            businessHours: profile.business_hours || null
        };
    }
    catch {
        return null;
    }
}

// URL foto profil; null kalau di privat / tidak ada
async function fetchProfilePhoto(sock, jid) {
    try {
        const url = await sock.profilePictureUrl(jid, 'image');
        return url || null;
    }
    catch {
        return null;
    }
}

export function attachDevice(sock) {
    // profil perangkat real-time via direktori USync
    sock.CekDevice = async (target, options = {}) => {
        const jid = toPhoneJid(target);
        if (isJidGroup(jid) || isJidNewsletter(jid) || isLidUser(jid)) {
            throw new Error('CekDevice: target harus nomor/JID pribadi, bukan grup/newsletter');
        }
        const [entry] = await queryUserDirectory(sock, [jid]);
        const data = entry?.data;
        const exists = !!data?.contact;
        const deviceList = data?.devices?.deviceList || [];
        const about = typeof data?.status === 'object' && data.status
            ? { text: data.status.status ?? null, setAt: data.status.setAt ?? null }
            : { text: null, setAt: null };
        const result = {
            jid,
            exists,
            lid: data?.lid || null,
            about: about.text,
            aboutSetAt: about.setAt,
            business: exists ? await checkBusiness(sock, jid) : false,
            devices: deviceList
                .map(device => ({
                    id: device.id,
                    role: DEVICE_ROLES(device.id),
                    isHosted: !!device.isHosted
                }))
                .sort((a, b) => a.id - b.id),
            deviceCount: deviceList.length,
            phoneDeviceFound: deviceList.some(device => device.id === 0)
        };
        const msg = options.message || options.msg;
        const key = msg?.key || (options.key?.id ? options.key : null);
        if (key?.id) {
            result.platform = getDevice(key.id);
        }
        return result;
    };

    // status nomor: aktif, bisnis lengkap, foto, about, perangkat, daur ulang, ban
    sock.CekNomor = async (input, options = {}) => {
        const targets = (Array.isArray(input) ? input : [input]).map(toPhoneJid);
        if (!targets.length) {
            return [];
        }
        const pnUsers = targets.map(jid => String(jid).split('@')[0].split(':')[0]);
        const storedLids = await readStoredLids(sock, pnUsers);
        const entries = await queryUserDirectory(sock, targets, {
            withDevices: options.devices !== false,
            withStatus: options.about !== false
        });
        const results = [];
        for (const { requestedJid, data } of entries) {
            const pnUser = String(requestedJid).split('@')[0].split(':')[0];
            const exists = !!data?.contact;
            const lid = data?.lid || null;
            const freshLidUser = lidUserOf(lid);
            const oldLidUser = storedLids[pnUser] || null;
            let recycled = false;
            let banned = false;
            let history = 'unknown';
            if (oldLidUser) {
                history = 'known';
                if (exists && freshLidUser && oldLidUser !== freshLidUser) {
                    recycled = true;
                }
                if (!exists) {
                    banned = true;
                }
            }
            const deviceList = data?.devices?.deviceList || [];
            const status = exists && typeof data?.status === 'object' && data.status ? data.status : null;
            let business = null;
            let profilePhoto = null;
            if (exists) {
                [business, profilePhoto] = await Promise.all([
                    fetchBusinessProfile(sock, requestedJid),
                    fetchProfilePhoto(sock, requestedJid)
                ]);
            }
            results.push({
                jid: requestedJid,
                number: pnUser,
                exists,
                registered: exists,
                recycled,
                banned,
                history,
                lid,
                lidChanged: recycled,
                about: status?.status ?? null,
                aboutSetAt: status?.setAt ?? null,
                business,
                profilePhoto,
                devices: deviceList
                    .map(device => ({
                        id: device.id,
                        role: DEVICE_ROLES(device.id),
                        isHosted: !!device.isHosted
                    }))
                    .sort((a, b) => a.id - b.id),
                deviceCount: deviceList.length,
                checkedAt: new Date().toISOString()
            });
            if (exists && lid) {
                try {
                    await sock.signalRepository.lidMapping.storeLIDPNMappings([{ lid, pn: requestedJid }]);
                }
                catch { }
            }
        }
        return Array.isArray(input) ? results : results[0];
    };
}
