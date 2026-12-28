// @zporskie/z-baileys by ZporSkie
// CallPlayer: telepon + muter musik via stack VoIP (baileys-voip, optional)
// Butuh: npm install baileys-voip node-datachannel + ffmpeg di PATH untuk audio non-raw
import { createReadStream } from 'node:fs';
import { PassThrough } from 'node:stream';
import { loadMedia, isMediaUrl, fetchBuffer, streamFromBuffer } from './utils.js';

const VOIP_MODULE = 'baileys-voip';
const CALL_MANAGER_KEY = Symbol.for('@zporskie/z-baileys/callManager');

let voipModule;

async function loadVoip() {
    if (voipModule) {
        return voipModule;
    }
    const moduleId = VOIP_MODULE;
    voipModule = await import(moduleId);
    return voipModule;
}

function jidToUser(jid) {
    if (jid.includes('@')) {
        return jid.split(':')[0] + (jid.includes('@lid') ? '@lid' : '@s.whatsapp.net');
    }
    return jid.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
}

async function getOrCreateManager(sock) {
    if (!sock[CALL_MANAGER_KEY]) {
        sock[CALL_MANAGER_KEY] = (async () => {
            const mod = await loadVoip();
            return mod.createCallManager(sock);
        })().catch(error => {
            sock[CALL_MANAGER_KEY] = undefined;
            throw new Error(`Gagal init CallManager. Pastikan "baileys-voip" + "node-datachannel" ter-install: npm install baileys-voip node-datachannel. Detail: ${error?.message || error}`);
        });
    }
    return sock[CALL_MANAGER_KEY];
}

export function getCallManager(sock) {
    return getOrCreateManager(sock);
}

async function audioToStream(audio) {
    if (typeof audio === 'string') {
        if (isMediaUrl(audio)) {
            return streamFromBuffer(await fetchBuffer(audio));
        }
        return createReadStream(audio);
    }
    if (Buffer.isBuffer(audio)) {
        return streamFromBuffer(audio);
    }
    if (typeof audio.pipe === 'function') {
        return audio;
    }
    const data = await loadMedia(audio);
    return streamFromBuffer(data.buffer);
}

export async function callWithMusic(sock, jid, audio) {
    const mod = await loadVoip();
    const manager = await getOrCreateManager(sock);
    const call = await manager.place(jidToUser(jid));
    try {
        await mod.entersState(call, mod.CallStatus.Active, 45000);
    }
    catch (error) {
        await call.hangup().catch(() => { });
        throw new Error(`Panggilan tidak aktif dalam 45 detik (ditolak / tidak diangkat). Detail: ${error?.message || error}`);
    }
    const player = mod.createAudioPlayer({ behaviors: { noSubscriber: 'pause' } });
    call.subscribe(player);
    const resource = mod.createAudioResource(await audioToStream(audio), { inlineVolume: true });
    player.play(resource);
    const handle = {
        callId: call.id,
        state: () => String(call.state?.status || 'unknown'),
        pause: () => player.pause(),
        resume: () => player.unpause(),
        stop: async () => {
            try {
                player.stop();
            }
            finally {
                await call.hangup().catch(() => { });
            }
        }
    };
    const onEnd = () => {
        player.stop();
        call.off(mod.CallStatus.Ended, onEnd);
    };
    call.on(mod.CallStatus.Ended, onEnd);
    return handle;
}

export function attachCallPlayer(sock) {
    sock.CallPlayer = (jid, audio) => callWithMusic(sock, jid, audio);
    sock.getCallManager = () => getOrCreateManager(sock);
}
