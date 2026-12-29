// @zporskie/z-baileys by ZporSkie
// Contoh lengkap: QR, Pairing, Custom Pairing, semua fitur utama.
// Jalankan: node example.js
import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} from './lib/index.js'
import { Boom } from '@hapi/boom'
import pino from 'pino'

const logger = pino({ level: 'silent' })
const SESSION_DIR = './auth_info'

async function connect() {
    const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR)
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        version,
        logger,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, logger)
        },
        markOnlineOnConnect: false,
        syncFullHistory: false
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
        if (qr) {
            console.log('\n[QR] Scan QR ini pakai WhatsApp HP kamu:')
            console.log(qr)
        }
        if (connection === 'open') {
            console.log('[OK] Bot connect sebagai', sock.user?.id)
        }
        if (connection === 'close') {
            const code = (lastDisconnect?.error)?.output?.statusCode ?? 0
            const shouldReconnect = code !== DisconnectReason.loggedOut
            console.log('[x] Connection close:', code, shouldReconnect ? '(reconnect...)' : '(logged out, hapus folder auth_info)')
            if (shouldReconnect) {
                connect()
            }
        }
    })

    sock.ev.on('messages.upsert', async ({ messages, type }) => {
        if (type !== 'notify') return
        const msg = messages[0]
        if (!msg?.message || msg.key.fromMe) return
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
        const from = msg.key.remoteJid

        if (text === 'ping') {
            await sock.sendMessage(from, { text: 'pong! @zporskie/z-baileys v2.0.0' }, { quoted: msg })
        }

        if (text === 'sticker' && msg.message.imageMessage) {
            await sock.sendSticker(from, msg, { quoted: msg })
        }

        if (text.startsWith('tiktok ') && from) {
            const url = text.replace('tiktok ', '').trim()
            const result = await sock.TikDl(url)
            await sock.sendMessage(from, { video: { url: result.video }, caption: result.caption })
        }

        if (text === 'button') {
            await sock.Button(from, {
                text: 'Halo! Ini tombol interaktif dari z-baileys.',
                footer: 'Powered by ZporSkie',
                buttons: [
                    { id: 'btn-halo', text: 'Sapa Saya' },
                    { url: 'https://github.com/zporskie/z-baileys', text: 'Buka GitHub' },
                    { copy: 'ZPOR2026', text: 'Copy Kode' }
                ]
            }, { quoted: msg })
        }
    })

    // Custom pairing (komentari baris QR di atas kalau mau pakai pairing code):
    // const code = await sock.CustomPairRequest('6281234567890')
    // console.log('Kode pairing:', code)

    return sock
}

connect().catch(err => {
    console.error('Gagal start:', err)
    process.exit(1)
})
