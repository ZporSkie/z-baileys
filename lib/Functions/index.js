// @zporskie/z-baileys by ZporSkie
// Socket layer ZporSkie: makeWASocket + Sticker, CallPlayer, TikDl, CustomPairing,
// Newsletter, Group, Chat, Rich Message, View Once - semua terpasang otomatis.
import { DEFAULT_CONNECTION_CONFIG, ZPORSKIE_BROWSER, ZPORSKIE_BANNER } from '../Defaults/index.js';
import { initAuthCreds } from '../Utils/auth-utils.js';
import { makeCommunitiesSocket } from '../Socket/communities.js';
import { attachSticker } from './sticker.js';
import { attachCallPlayer } from './call-player.js';
import { attachTikDl } from './tikdl.js';
import { attachPairing } from './pairing.js';
import { attachNewsletter } from './newsletter.js';
import { attachGroup } from './group.js';
import { attachChat } from './chat.js';
import { attachRich } from './rich.js';
import { attachRvo } from './rvo.js';

export * from './sticker.js';
export * from './call-player.js';
export * from './tikdl.js';
export * from './pairing.js';
export * from './rich.js';
export * from './rvo.js';
export { fetchBuffer, loadMedia } from './utils.js';
export { addExifToWebp } from './exif.js';

function memoryAuthState() {
    const creds = initAuthCreds();
    const store = {};
    return {
        creds,
        keys: {
            get: async (type, ids) => {
                const result = {};
                const bucket = store[type] || {};
                for (const id of ids) {
                    if (bucket[id] !== undefined && bucket[id] !== null) {
                        result[id] = bucket[id];
                    }
                }
                return result;
            },
            set: async (data) => {
                for (const type of Object.keys(data)) {
                    store[type] = store[type] || {};
                    Object.assign(store[type], data[type]);
                }
            }
        }
    };
}

export function attachZporSkieFunctions(sock) {
    attachSticker(sock);
    attachCallPlayer(sock);
    attachTikDl(sock);
    attachPairing(sock);
    attachNewsletter(sock);
    attachGroup(sock);
    attachChat(sock);
    attachRich(sock);
    attachRvo(sock);
    return sock;
}

function printBannerOnce(sock) {
    const onConnection = (update) => {
        if (update.connection !== 'open') {
            return;
        }
        sock.ev.off('connection.update', onConnection);
        console.log(`\n${ZPORSKIE_BANNER}\n`);
    };
    sock.ev.on('connection.update', onConnection);
}

export const makeZporSkieSocket = (config = {}) => {
    const { showBanner = true, ...rest } = config;
    const clean = {};
    for (const [key, value] of Object.entries(rest)) {
        if (value !== undefined) {
            clean[key] = value;
        }
    }
    const merged = { ...DEFAULT_CONNECTION_CONFIG, ...clean };
    if (clean.browser === undefined) {
        merged.browser = ZPORSKIE_BROWSER;
    }
    if (!merged.auth) {
        merged.auth = memoryAuthState();
    }
    const sock = makeCommunitiesSocket(merged);
    attachZporSkieFunctions(sock);
    if (showBanner !== false) {
        printBannerOnce(sock);
    }
    return sock;
};

export default makeZporSkieSocket;
