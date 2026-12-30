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
        return !!(profile && (profile.description || profile.email || profile.address || profile.website?.length));
    }
    catch {
        return false;
    }
}

export function attachDevice(sock) {
    /**
     * Cek perangkat seseorang secara real-time lewat direktori USync.
     * Hasil: daftar perangkat (ponsel utama + perangkat tertaut), LID, status about, dan platform.
     * Catatan jujur: WhatsApp tidak mengekspos merk/seri HP lawan ke klien lain —
     * yang tersedia cuma platform (Android/iOS/Web/Desktop) dari ID pesan dan daftar perangkat.
     */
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

    /**
     * Cek nomor WhatsApp: masih aktif, sudah registrasi, daur ulang, atau kena ban.
     * Deteksi daur ulang & ban membandingkan LID lama (pemetaan yang pernah dilihat library)
     * dengan LID segar dari server:
     *  - LID berubah  -> nomor pindah tangan / daur ulang (recycled: true)
     *  - dulu aktif, sekarang hilang -> ban / hapus akun (banned: true)
     * Kalau nomor belum pernah dilihat library sebelumnya, history = 'unknown'
     * dan recycled/banned dihitung false (tidak ada pembanding).
     */
    sock.CekNomor = async (input, options = {}) => {
        const targets = (Array.isArray(input) ? input : [input]).map(toPhoneJid);
        if (!targets.length) {
            return [];
        }
        const pnUsers = targets.map(jid => String(jid).split('@')[0].split(':')[0]);
        const storedLids = await readStoredLids(sock, pnUsers);
        const entries = await queryUserDirectory(sock, targets, {
            withDevices: options.devices !== false,
            withStatus: false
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
                deviceCount: deviceList.length,
                checkedAt: new Date().toISOString()
            });
            // simpan pemetaan terbaru supaya pengecekan berikutnya punya pembanding
            if (exists && lid) {
                try {
                    await sock.signalRepository.lidMapping.storeLIDPNMappings([{ lid, pn: requestedJid }]);
                }
                catch {
                    // pemetaan gagal tersimpan tidak memengaruhi hasil
                }
            }
        }
        return Array.isArray(input) ? results : results[0];
    };
}
