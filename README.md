<div align="center">

<h1>@zporskie/z-baileys</h1>

<h3>WhatsApp Web API Library — by ZporSkie</h3>

<p>Library WhatsApp Bot multi-device paling lengkap: Sticker, CallPlayer, TikDl,
Custom Pairing, Newsletter, Group, Rich Message, Interactive Button & Carousel.</p>

<p>
  <a href="https://www.npmjs.com/package/@zporskie/z-baileys">
    <img src="https://img.shields.io/npm/v/@zporskie/z-baileys?style=for-the-badge&logo=npm&color=CB3837&label=NPM%20VERSION" alt="npm version">
  </a>
  <a href="https://www.npmjs.com/package/@zporskie/z-baileys">
    <img src="https://img.shields.io/npm/dt/@zporskie/z-baileys?style=for-the-badge&logo=npm&color=764ABC&label=DOWNLOADS" alt="npm downloads">
  </a>
  <a href="https://github.com/zporskie/z-baileys">
    <img src="https://img.shields.io/github/stars/zporskie/z-baileys?style=for-the-badge&logo=github&color=F9DB6D&label=STARS" alt="github stars">
  </a>
  <a href="https://github.com/zporskie/z-baileys/blob/main/LICENSE">
    <img src="https://img.shields.io/badge/LICENSE-MIT-3DA639?style=for-the-badge&logo=opensourceinitiative&logoColor=white" alt="license MIT">
  </a>
</p>

<p>
  <a href="https://nodejs.org">
    <img src="https://img.shields.io/badge/NODE-%E2%89%A520-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js >= 20">
  </a>
  <a href="https://github.com/zporskie/z-baileys">
    <img src="https://img.shields.io/badge/AUTHOR-ZporSkie-5865F2?style=for-the-badge&logo=github&logoColor=white" alt="author ZporSkie">
  </a>
  <a href="https://github.com/zporskie/z-baileys/releases">
    <img src="https://img.shields.io/badge/RELEASE-2.0.0-blue?style=for-the-badge&logo=semanticrelease&logoColor=white" alt="release 2.0.0">
  </a>
  <a href="#">
    <img src="https://img.shields.io/badge/TYPE%20SCRIPT-%F0%9F%92%AA%20TYPES%20INCLUDED-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="typescript types">
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/ESM-Support-FFD43B?style=flat-square&logo=javascript&logoColor=black" alt="ESM">
  <img src="https://img.shields.io/badge/CJS-Support-FFD43B?style=flat-square&logo=javascript&logoColor=black" alt="CJS">
  <img src="https://img.shields.io/badge/Multi%20Device-Support-25D366?style=flat-square&logo=whatsapp&logoColor=white" alt="multi device">
  <img src="https://img.shields.io/badge/Newsletter-Support-25D366?style=flat-square&logo=whatsapp&logoColor=white" alt="newsletter">
  <img src="https://img.shields.io/badge/Sticker%20Engine-Built%20In-8B5CF6?style=flat-square" alt="sticker engine">
  <img src="https://img.shields.io/badge/No%20Telemetry-100%25-22C55E?style=flat-square" alt="no telemetry">
</p>

</div>

---

## ✨ Fitur

- 🔗 **Connect 3 cara** — QR Code, Pairing Code, dan **Custom Pairing** (kode pilihan sendiri, 8 karakter)
- 🖼️ **Sticker Engine** — `Sticker`, `StickerGif` (animasi), `StickerAudio` (sticker + suara), EXIF packname/author otomatis
- 📞 **CallPlayer** — telepon + muter musik, kontrol `play / pause / resume / stop`
- 🎵 **TikDl** — download TikTok tanpa watermark (snaptik.fi + fallback tikwm)
- 📢 **Newsletter / Channel** — create, follow, send, metadata, react, subscribers
- 👥 **Group lengkap** — create, add/kick/promote/demote, invite, join, settings
- 💬 **Private Chat** — send, read, typing, recording, presence, block
- 🎛️ **Rich Message** — Button interaktif, List, Carousel, Code Block & Table, **AI Icon**
- 👁️ **View Once / RVO** — kirim, deteksi, download, dan resend pesan sekali lihat
- 🕒 **Ephemeral** — pesan hilang otomatis (24 jam / 7 hari / 90 hari)
- 📦 **Semua tipe pesan** — text, image, video, audio, document, sticker, location, contact, poll, reaction, edit, delete
- 🛡️ **Aman & transparan** — session hanya disimpan lokal (`auth_info`), tanpa telemetri, connect hanya ke server WhatsApp resmi

---

## 📑 Daftar Isi

| # | Bagian | Link |
|---|--------|------|
| 1 | Instalasi | [Lihat](#-1-instalasi) |
| 2 | Koneksi (QR / Pairing / Custom Pairing / Auto Reconnect) | [Lihat](#-2-koneksi) |
| 3 | Kirim Pesan (Semua Tipe) | [Lihat](#-3-kirim-pesan) |
| 4 | Sticker (Sticker / StickerGif / StickerAudio) | [Lihat](#-4-sticker) |
| 5 | Rich Message (Button / List / Carousel / AI Icon) | [Lihat](#-5-rich-message) |
| 6 | Group (Lengkap) | [Lihat](#-6-group) |
| 7 | Newsletter / Channel | [Lihat](#-7-newsletter--channel) |
| 8 | Private Chat | [Lihat](#-8-private-chat) |
| 9 | Call / CallPlayer (Telepon + Musik) | [Lihat](#-9-call--callplayer) |
| 10 | TikDl (Download TikTok) | [Lihat](#-10-tikdl-download-tiktok) |
| 11 | Event Handler | [Lihat](#-11-event-handler) |
| 12 | Tipe Pesan yang Didukung | [Lihat](#-12-tipe-pesan-yang-didukung) |
| A | Tutorial: Cek Prasyarat | [Lihat](#-tutorial-a--cek-prasyarat) |
| B | Tutorial: Install | [Lihat](#-tutorial-b--install) |
| C | Tutorial: First Run (Connect Pertama) | [Lihat](#-tutorial-c--first-run) |
| D | Tutorial: 24/7 (PM2 / Termux / VPS / Pterodactyl) | [Lihat](#-tutorial-d--jalankan-247) |
| E | Tutorial: Update & Troubleshooting | [Lihat](#-tutorial-e--update--troubleshooting) |
| F | FAQ (Pertanyaan Umum) | [Lihat](#-faq) |
| — | Credits | [Lihat](#-credits) |

---

## 📥 1. Instalasi

**Syarat:** Node.js `>= 20` (disarankan Node 22 LTS). Cek versi kamu → `node -v`

**Via NPM (cara cepat):**

```bash
npm install @zporskie/z-baileys
```

**Lengkap (sticker + thumbnail + koneksi stabil), disarankan:**

```bash
npm install @zporskie/z-baileys sharp ws
```

**Fitur telepon + musik (opsional):**

```bash
npm install @zporskie/z-baileys baileys-voip node-datachannel
```

**Via GitHub:**

```bash
git clone https://github.com/zporskie/z-baileys.git
cd z-baileys
npm install
```

> Module ini **ESM + CJS dua-duanya jalan**. Bisa `import` maupun `require`.

---

## 🔌 2. Koneksi

### QR Code (scan layar)

```js
import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} from '@zporskie/z-baileys'
import { Boom } from '@hapi/boom'
import pino from 'pino'

const logger = pino({ level: 'silent' })

async function connect() {
    const { state, saveCreds } = await useMultiFileAuthState('./auth_info')
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        version,
        logger,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, logger)
        }
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
        if (qr) console.log('[QR]', qr) // paste ke web qrcode-generator lalu scan
        if (connection === 'open') console.log('[OK] Connect sebagai', sock.user.id)
        if (connection === 'close') {
            const code = lastDisconnect?.error?.output?.statusCode
            if (code !== DisconnectReason.loggedOut) {
                connect() // reconnect otomatis, session tetap aman
            } else {
                console.log('[x] Logged out. Hapus folder auth_info lalu scan ulang.')
            }
        }
    })
}

connect()
```

> **Tampilin QR di terminal?** Tambahkan `qrcode-terminal`:
>
> ```js
> import qrcode from 'qrcode-terminal'
> // di dalam connection.update:
> if (qr) qrcode.generate(qr, { small: true })
> ```

### Pairing Code (tanpa scan, pakai nomor HP)

```js
// ...setelah makeWASocket seperti contoh di atas:
if (!sock.authState.creds.registered) {
    const code = await sock.PairRequest('6281234567890') // format: kode negara + nomor
    console.log('Pairing code:', code)
}
```

### Custom Pairing (kode pilihan sendiri — 8 karakter huruf besar/angka)

```js
if (!sock.authState.creds.registered) {
    // otomatis generate kode acak (8 karakter):
    const code = await sock.CustomPairRequest('6281234567890')

    // atau tentukan sendiri kodenya (WAJIB tepat 8 karakter A-Z / 0-9):
    const kode = await sock.CustomPairRequest('6281234567890', { code: 'ZPOR2026' })

    console.log('Kode:', kode)
    // Buka WhatsApp > Setelan > Perangkat Tertaut > Tautkan Perangkat > Masukkan kode
}
```

### Auto Reconnect 24/7 (tanpa auto-logout)

```js
sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'close') {
        const reason = new Boom(lastDisconnect?.error).output.statusCode
        const bolehReconnect = reason !== DisconnectReason.loggedOut
        console.log('[x] Disconnect:', reason, bolehReconnect ? '→ reconnect' : '→ stop')

        if (bolehReconnect) {
            setTimeout(() => connect(), 3000) // jeda 3 detik biar aman
        }
    }
})
```

> `DisconnectReason.loggedOut` (kode 401) = logout permanen → **tidak** auto-reconnect, harus scan ulang.
> Error kecil lain (410, 428, 515, timedOut, dll) → reconnect otomatis, **session tidak dihapus**.

---
## 💬 3. Kirim Pesan

Semua lewat satu pintu: `sock.sendMessage(jid, content, options)`.

**Text:**

```js
await sock.sendMessage('6281234567890@s.whatsapp.net', { text: 'Halo dari @zporskie/z-baileys!' })
```

**Reply / quoted:**

```js
await sock.sendMessage(jid, { text: 'Ini balasan' }, { quoted: msg })
```

**Mention user:**

```js
await sock.sendMessage(jid, {
    text: 'Hai @6281234567890!',
    mentions: ['6281234567890@s.whatsapp.net']
})
```

**Image (URL / buffer / path):**

```js
await sock.sendMessage(jid, {
    image: { url: 'https://files.catbox.moe/foto.jpg' },
    caption: 'Foto kucing'
})
```

**Video + caption:**

```js
await sock.sendMessage(jid, { video: './video.mp4', caption: 'Video keren' })
```

**Audio / Voice Note (PTT):**

```js
await sock.sendMessage(jid, { audio: { url: './lagu.mp3' }, ptt: true, mimetype: 'audio/mpeg' })
```

**Document:**

```js
await sock.sendMessage(jid, {
    document: { url: './file.pdf' },
    fileName: 'Laporan.pdf',
    mimetype: 'application/pdf',
    caption: 'Ini file PDF'
})
```

**Location:**

```js
await sock.sendMessage(jid, {
    location: { degreesLatitude: -6.2, degreesLongitude: 106.816, name: 'Monas Jakarta' }
})
```

**Contact (vCard):**

```js
const vcard = 'BEGIN:VCARD\n'
    + 'VERSION:3.0\n'
    + 'FN:ZporSkie\n'
    + 'TEL;type=CELL;type=VOICE;waid=6281234567890:+62 812-3456-7890\n'
    + 'END:VCARD'

await sock.sendMessage(jid, {
    contacts: { displayName: 'ZporSkie', contacts: [{ vcard }] }
})
```

**Poll / Voting:**

```js
await sock.sendMessage(jid, {
    poll: {
        name: 'Makan apa hari ini?',
        values: ['Nasi Goreng', 'Mie Ayam', 'Bakso'],
        selectableCount: 1
    }
})
```

**Reaction (emoji):**

```js
await sock.sendMessage(jid, { react: { text: '❤️', key: msg.key } })
```

**Edit pesan:**

```js
const sent = await sock.sendMessage(jid, { text: 'Halo!' })
await sock.sendMessage(jid, { text: 'Halo (sudah diedit)!', edit: sent.key })
```

**Delete pesan (unsend):**

```js
const sent = await sock.sendMessage(jid, { text: 'Bye' })
await sock.sendMessage(jid, { delete: sent.key })
```

**View Once (sekali lihat):**

```js
await sock.ViewOnce.send(jid, { image: { url: './foto.jpg' }, caption: 'Sekali lihat ya' })
```

**Ephemeral (pesan hilang otomatis):**

```js
await sock.Ephemeral.send(jid, { text: 'Pesan ini hilang sendiri' }, { expiration: 86400 }) // 24 jam
```

**Forward pesan:**

```js
await sock.sendMessage(jid, { forward: msg, contextInfo: { isForwarded: true } })
```

**Status WhatsApp:**

```js
await sock.sendMessage('status@broadcast', { text: 'Status dari bot!' })
```

---

## 🖼️ 4. Sticker

Semua fungsi sticker otomatis nempel di `sock`. Packname & author default: **ZporSkie**.

**Sticker dari gambar (jpg/png/webp):**

```js
// langsung jadi buffer webp 512x512 + EXIF
const webp = await sock.Sticker('./foto.jpg')

// kirim ke chat
await sock.sendMessage(jid, { sticker: webp })
```

**Sticker custom pack/author:**

```js
const webp = await sock.Sticker('./foto.jpg', {
    pack: 'Sticker Saya',
    author: 'ZporMF',
    emojis: ['❤️', '🔥']
})
```

**Sticker animasi (dari video / GIF):**

```js
const webp = await sock.StickerGif('./video.mp4')   // auto convert ke webp animasi
await sock.sendMessage(jid, { sticker: webp })
```

**Sticker + suara (sticker audio):**

```js
const hasil = await sock.StickerAudio('./video.mp4', './audio.mp3')
// hasil = { sticker: Buffer, sound: Buffer }

await sock.sendMessage(jid, { sticker: hasil.sticker })
await sock.sendMessage(jid, { audio: hasil.sound, ptt: true })
```

**Sekali kirim (shortcuts):**

```js
// dari file / URL / buffer / pesan (msg berisi image/video)
await sock.sendSticker(jid, './foto.jpg', { quoted: msg })
await sock.sendStickerGif(jid, 'https://files.catbox.moe/anim.mp4', { quoted: msg })
await sock.sendStickerAudio(jid, './video.mp4', './sound.mp3', { quoted: msg })

// langsung dari pesan yang di-reply:
await sock.sendSticker(jid, msg, { quoted: msg }) // msg = pesan berisi gambar
```

**Input yang didukung:** Buffer, URL `https://...`, path file, stream, atau objek pesan.

> Sticker engine butuh `sharp` (`npm install sharp`) untuk gambar, dan `ffmpeg` di sistem untuk video/GIF/suara.

---

## 🎛️ 5. Rich Message

### Button (interactive / native flow)

```js
await sock.Button(jid, {
    text: 'Pilih salah satu tombol di bawah 👇',
    footer: 'Powered by ZporSkie',
    buttons: [
        { id: 'btn1', text: 'Tombol Biasa' },
        { url: 'https://github.com/zporskie/z-baileys', text: 'Buka GitHub' },
        { call: '6281234567890', text: 'Telepon' },
        { copy: 'ZPOR2026', text: 'Copy Kode' }
    ]
})
```

### Button + gambar / video

```js
await sock.Button(jid, {
    image: { url: './poster.jpg' },
    caption: 'Paket premium tersedia!',
    footer: '© ZporMF Bot',
    buttons: [{ id: 'beli', text: 'Beli Sekarang' }, { copy: 'PROMO50', text: 'Copy Kode Promo' }]
})
```

### List (menu pilihan)

```js
await sock.List(jid, {
    title: 'Menu Utama',
    text: 'Silakan pilih fitur:',
    buttonText: 'PILIH MENU',
    footer: 'ZporMF Bot',
    sections: [{
        title: 'Fitur',
        rows: [
            { title: 'Sticker', rowId: 'fitur-sticker', description: 'Bikin sticker dari foto' },
            { title: 'TikTok', rowId: 'fitur-tiktok', description: 'Download video TikTok' },
            { title: 'Group', rowId: 'fitur-group', description: 'Kelola grup' }
        ]
    }]
})
```

### Carousel (banyak kartu)

```js
await sock.Carousel(jid, {
    text: 'Pilih produk:',
    footer: 'Swipe kartu di bawah ➡️',
    cards: [
        { image: { url: './produk1.jpg' }, caption: 'Kaos ZporSkie', footer: 'Rp99.000', nativeFlow: [{ id: 'beli1', text: 'Beli' }] },
        { image: { url: './produk2.jpg' }, caption: 'Hoodie ZporSkie', footer: 'Rp199.000', nativeFlow: [{ id: 'beli2', text: 'Beli' }] },
        { image: { url: './produk3.jpg' }, caption: 'Topi ZporSkie', footer: 'Rp79.000', nativeFlow: [{ id: 'beli3', text: 'Beli' }] }
    ]
})
```

### Rich — Code Block & Table (gaya AI)

```js
// Code block
await sock.Rich(jid, {
    header: 'Contoh Kode',
    text: 'Ini contoh install:',
    code: ['npm install @zporskie/z-baileys'],
    language: 'bash'
})

// Table
await sock.Rich(jid, {
    header: 'Daftar Harga',
    table: {
        title: 'Paket',
        rows: [
            { isHeading: true, items: ['Paket', 'Harga'] },
            { items: ['Basic', 'Gratis'] },
            { items: ['Premium', 'Rp50.000'] }
        ]
    }
})
```

### AI Icon & AI Rich

```js
import { AiSections } from '@zporskie/z-baileys'

// ikon "AI sedang berpikir" (seperti chat Meta AI)
await sock.AIIcon(jid, 'Bot sedang berpikir...')

// pesan AI penuh: text, code, divider, image, action list
await sock.AIRich(jid, [
    AiSections.text('Halo! Aku bot AI.'),
    AiSections.code('npm install @zporskie/z-baileys', 'bash'),
    AiSections.divider(),
    AiSections.actionList([
        { title: 'Download Library', url: 'https://github.com/zporskie/z-baileys' },
        { title: 'Lihat Dokumentasi' }
    ])
], { footer: 'Powered by ZporSkie' })
```

---

## 👥 6. Group

```js
// Bikin grup
const group = await sock.Group.create('Grup ZporSkie', ['6281234567890@s.whatsapp.net'])
console.log('JID grup:', group.id)

// Metadata grup
const meta = await sock.Group.metadata(groupJid)

// Tambah / keluarkan / promote / demote anggota
await sock.Group.add(groupJid, ['6289999999999@s.whatsapp.net'])
await sock.Group.kick(groupJid, ['6289999999999@s.whatsapp.net'])
await sock.Group.promote(groupJid, ['6281234567890@s.whatsapp.net'])
await sock.Group.demote(groupJid, ['6281234567890@s.whatsapp.net'])

// Update grup (subject / description / announce / restrict / ephemeral)
await sock.Group.update(groupJid, {
    subject: 'Nama Baru Grup',
    description: 'Deskripsi baru',
    announce: true,   // true = hanya admin yang bisa kirim
    restrict: false,  // true = hanya admin yang bisa edit info grup
    ephemeral: 604800 // 7 hari (0 = matikan)
})

// Link invite
const link = await sock.Group.invite(groupJid)   // https://chat.whatsapp.com/xxxx
const info  = await sock.Group.inviteInfo(link)  // info grup dari link
const jid   = await sock.Group.join(link)        // gabung grup dari link
const baru  = await sock.Group.revokeInvite(groupJid) // reset link invite

// Lihat daftar anggota & admin
const semuaAnggota = await sock.Group.participants(groupJid)
const paraAdmin   = await sock.Group.admins(groupJid)

// Keluar dari grup
await sock.Group.leave(groupJid)
```

---

## 📢 7. Newsletter / Channel

```js
// Bikin channel
const nl = await sock.Newsletter.create('ZporSkie Updates', 'Channel resmi update library')
console.log('JID channel:', nl.id) // xxxx@newsletter

// Kirim pesan ke channel
await sock.Newsletter.send('xxxx@newsletter', { text: 'Halo subscribers!' })

// Follow / unfollow channel lain
await sock.Newsletter.follow('1234567890@newsletter')
await sock.Newsletter.unfollow('1234567890@newsletter')

// Metadata channel
const meta = await sock.Newsletter.metadata('xxxx@newsletter')

// React pesan channel (serverId = id pesan di channel)
await sock.Newsletter.react('xxxx@newsletter', '45', '❤️')

// Ambil pesan channel terbaru
const pesan = await sock.Newsletter.messages('xxxx@newsletter', 20)

// Update channel
await sock.Newsletter.updateName('xxxx@newsletter', 'Nama Baru')
await sock.Newsletter.updateDescription('xxxx@newsletter', 'Deskripsi baru')
await sock.Newsletter.updatePicture('xxxx@newsletter', './logo.jpg')
await sock.Newsletter.removePicture('xxxx@newsletter')

// Jumlah subscriber & mute
const subs = await sock.Newsletter.subscribers('xxxx@newsletter')
await sock.Newsletter.mute('xxxx@newsletter')
await sock.Newsletter.unmute('xxxx@newsletter')

// Hapus channel (harus owner)
await sock.Newsletter.delete('xxxx@newsletter')
```

> `sock.Channel` adalah alias dari `sock.Newsletter` — dua-duanya bisa.

---

## 💬 8. Private Chat

```js
const target = '6281234567890@s.whatsapp.net'

// Kirim pesan
await sock.Chat.send(target, { text: 'Halo bro!' })

// Tandai pesan sudah dibaca
await sock.Chat.read(msg)

// Typing... / stop typing
await sock.Chat.typing(target)
await sock.Chat.stopTyping(target)

// Recording... (sedang merekam suara)
await sock.Chat.recording(target)
await sock.Chat.stopRecording(target)

// Presence (online / offline)
await sock.Chat.presence(target, 'available')

// Foto profil user
const url = await sock.Chat.profilePicture(target)

// Block / unblock
await sock.Chat.block(target)
await sock.Chat.unblock(target)

// Hapus pesan
await sock.Chat.delete(sentMsg.key)
```

---

## 📞 9. Call / CallPlayer

**Terima & tolak panggilan masuk:**

```js
sock.ev.on('call', ({ from, id, status }) => {
    console.log('Panggilan masuk dari', from, 'status', status)
})

// tolak otomatis semua panggilan masuk:
sock.ev.on('call', async (call) => {
    await sock.rejectCall(call.id, call.from)
})
```

**Telepon + muter musik (CallPlayer):**

```js
// butuh: npm install baileys-voip node-datachannel
// audio bisa: path file / URL / Buffer / stream

const player = await sock.CallPlayer('6281234567890@s.whatsapp.net', './musik.mp3')
console.log('Status panggilan:', player.state()) // active

// Kontrol:
await player.pause()
await player.resume()
await player.stop() // stop musik + tutup telepon
```

> CallPlayer menunggu maksimal 45 detik sampai panggilan diangkat. Kalau ditolak / tidak diangkat → error jelas.

---

## 🎵 10. TikDl (Download TikTok)

```js
// download info TikTok tanpa watermark
const hasil = await sock.TikDl('https://www.tiktok.com/@user/video/7106594312292453675')

console.log(hasil)
// {
//   video: 'https://...no-watermark.mp4',
//   audio: 'https://...mp3',
//   cover: 'https://...jpg',
//   author: { nickname: '...', username: '...', avatar: '...' },
//   caption: 'judul video tiktok',
//   server: 'snaptik'
// }

// kirim video ke chat:
await sock.sendMessage(jid, {
    video: { url: hasil.video },
    caption: `${hasil.caption}\n\nBy @${hasil.author.username}`
})

// kirim audionya:
await sock.sendMessage(jid, { audio: { url: hasil.audio }, mimetype: 'audio/mpeg' })
```

> Server utama: **snaptik.fi**, fallback otomatis: **tikwm.com**.
> Link pendek `vt.tiktok.com` / `vm.tiktok.com` juga bisa.
> Network hanya aktif saat fungsi ini dipanggil.

---
## 📡 11. Event Handler

```js
// Pesan masuk (paling sering dipakai)
sock.ev.on('messages.upsert', ({ messages, type }) => {
    const msg = messages[0]
    if (type !== 'notify' || !msg.message || msg.key.fromMe) return
    const text = msg.message.conversation || msg.message.extendedTextMessage?.text
    console.log('Pesan dari', msg.key.remoteJid, ':', text)
})

// Status koneksi
sock.ev.on('connection.update', ({ connection, qr, receivedPendingNotifications }) => {
    console.log('[connection]', connection)
})

// Session update (wajib untuk save creds)
sock.ev.on('creds.update', saveCreds)

// Pesan di-update (dibaca / dihapus / diedit)
sock.ev.on('messages.update', (updates) => {
    for (const { key, update } of updates) {
        if (update.status === 3) console.log('Pesan dibaca:', key.id)
    }
})

// Pesan dihapus (delete untuk semua / recall)
sock.ev.on('messages.delete', ({ keys }) => console.log('Dihapus:', keys.length))

// Update grup (subject, deskripsi, foto, participant)
sock.ev.on('groups.update', (updates) => console.log('Grup update:', updates))
sock.ev.on('group-participants.update', ({ id, participants, action }) => {
    console.log(`Anggota ${action} di grup ${id}`, participants)
})

// Pesan di-reaction
sock.ev.on('message-reaction.update', (reactions) => console.log(reactions))

// Panggilan masuk
sock.ev.on('call', (call) => console.log('Call dari', call.from))

// Presence (online / typing / recording)
sock.ev.on('presence.update', ({ id, presences }) => console.log('Presence:', id))

// Kontak update
sock.ev.on('contacts.update', (contacts) => console.log('Kontak:', contacts))

// Newsletter channel
sock.ev.on('newsletter-message', (data) => console.log('Newsletter:', data))
```

---

## 📋 12. Tipe Pesan yang Didukung

| Tipe | Content Key | Contoh |
|------|-------------|--------|
| Text | `text` | `{ text: 'halo' }` |
| Image | `image` | `{ image: { url }, caption }` |
| Video | `video` | `{ video: { url }, caption }` |
| Audio | `audio` | `{ audio: { url }, ptt: true }` |
| Voice Note | `audio + ptt` | `{ audio: { url }, ptt: true }` |
| Document | `document` | `{ document: { url }, fileName }` |
| Sticker | `sticker` | `{ sticker: Buffer }` |
| Location | `location` | `{ location: { degreesLatitude, degreesLongitude } }` |
| Contact | `contacts` | `{ contacts: { displayName, contacts: [{ vcard }] } }` |
| Poll | `poll` | `{ poll: { name, values, selectableCount } }` |
| Reaction | `react` | `{ react: { text: '❤️', key } }` |
| Edit | `edit` | `{ text: 'baru', edit: key }` |
| Delete | `delete` | `{ delete: key }` |
| Forward | `forward` | `{ forward: msg }` |
| View Once | `viewOnceV2` | `{ ...content, viewOnceV2: true }` |
| Ephemeral | `ephemeral` | `{ ...content, ephemeral: true }` |
| Link Preview | `linkPreview` | `{ text: 'https://...', linkPreview: true }` |
| Album | `album` | `{ album: [{ image }, { video }] }` |
| Sticker Pack | `stickers` | `{ stickers: { cover, stickers } }` |
| Status | broadcast | kirim ke `status@broadcast` |
| Button | `nativeFlow` | lihat [Rich Message](#-5-rich-message) |
| List | `sections` | lihat [Rich Message](#-5-rich-message) |
| Carousel | `cards` | lihat [Rich Message](#-5-rich-message) |
| Rich Code/Table | `richResponse` | lihat [Rich Message](#-5-rich-message) |
| AI Icon/Rich | `AIRich / AIIcon` | lihat [Rich Message](#-5-rich-message) |

---

## 🧰 Tutorial A — Cek Prasyarat

**A.1. Cek versi Node (harus >= 20):**

```bash
node -v
```

> Output harus `v20.x.x`, `v22.x.x`, atau lebih baru.
> Kalau lebih lama / belum ada → download di https://nodejs.org (pilih **LTS**).

**A.2. Cek NPM:**

```bash
npm -v
```

**A.3. Cek ffmpeg (untuk sticker video, suara, thumbnail):**

```bash
ffmpeg -version
```

> Belum ada? Install:
> - **Ubuntu/Debian/VPS:** `sudo apt install ffmpeg -y`
> - **Termux:** `pkg install ffmpeg -y`
> - **Windows:** download dari https://ffmpeg.org, tambah ke PATH
> - **macOS:** `brew install ffmpeg`

**A.4. (Opsional) Cek git:**

```bash
git --version
```

---

## 📦 Tutorial B — Install

**B.1. Dari NPM (paling cepat):**

```bash
mkdir bot-saya && cd bot-saya
npm init -y
npm install @zporskie/z-baileys sharp ws @hapi/boom pino qrcode-terminal
```

**B.2. Dari GitHub:**

```bash
git clone https://github.com/zporskie/z-baileys.git
cd z-baileys
npm install
node example.js
```

**B.3. Struktur project yang rapi:**

```bash
bot-saya/
├── auth_info/     # session otomatis dibuat di sini
├── index.js       # script bot kamu
└── package.json
```

**B.4. ESM vs CJS:**
- `"type": "module"` di `package.json` → pakai `import`
- tanpa type / `"commonjs"` → pakai `require`

```js
// ESM (disarankan)
import makeWASocket from '@zporskie/z-baileys'

// CJS juga bisa
const makeWASocket = require('@zporskie/z-baileys').default
// atau
const { makeWASocket } = require('@zporskie/z-baileys')
```

---

## 🚀 Tutorial C — First Run

**C.1. Script minimal (QR):**

```js
// index.js
import makeWASocket, {
    useMultiFileAuthState,
    DisconnectReason,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} from '@zporskie/z-baileys'
import qrcode from 'qrcode-terminal'
import { Boom } from '@hapi/boom'
import pino from 'pino'

const logger = pino({ level: 'silent' })

async function connect() {
    const { state, saveCreds } = await useMultiFileAuthState('./auth_info')
    const { version } = await fetchLatestBaileysVersion()

    const sock = makeWASocket({
        version,
        logger,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(state.keys, logger)
        }
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
        if (qr) qrcode.generate(qr, { small: true })
        if (connection === 'open') console.log('[OK] Bot online!')
        if (connection === 'close') {
            const reason = new Boom(lastDisconnect?.error).output.statusCode
            if (reason !== DisconnectReason.loggedOut) {
                console.log('[..] Reconnect...')
                setTimeout(() => connect(), 3000)
            } else {
                console.log('[x] Logout. Hapus auth_info, jalankan lagi.')
            }
        }
    })

    sock.ev.on('messages.upsert', ({ messages, type }) => {
        if (type !== 'notify') return
        const msg = messages[0]
        if (!msg.message || msg.key.fromMe) return
        const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''
        if (text === 'ping') {
            sock.sendMessage(msg.key.remoteJid, { text: 'pong!' })
        }
    })
}

connect()
```

```bash
node index.js
```

**C.2. Pakai Pairing Code (HP kamera rusak / malas scan):**

Ganti bagian `if (qr)` jadi tidak perlu QR — tambahkan setelah `makeWASocket`:

```js
if (!sock.authState.creds.registered) {
    const code = await sock.PairRequest('6281234567890') // <- ganti nomor kamu
    console.log('Masukkan kode ini di WA:', code)
}
```

**C.3. Custom Pairing (kode versi kamu sendiri):**

```js
if (!sock.authState.creds.registered) {
    const code = await sock.CustomPairRequest('6281234567890')
    // atau: await sock.CustomPairRequest('6281234567890', { code: 'ZPOR2026' })
    console.log('Kode pairing kamu:', code)
}
```

> Kode WAJIB tepat **8 karakter** huruf besar/angka. Contoh: `ZPOR2026`.

**C.4. Cek connect sukses:**

- Terminal muncul: `Powered by ZporSkie | @zporskie/z-baileys`
- Log `[OK] Bot online!`
- Kirim `ping` dari HP lain / chat lain → bot balas `pong!`

---

## 🔁 Tutorial D — Jalankan 24/7

### D.1. PM2 (VPS / server — paling stabil)

```bash
npm install -g pm2
pm2 start index.js --name bot-zpor
pm2 save
pm2 startup   # auto start saat VPS reboot
pm2 logs bot-zpor      # lihat log
pm2 restart bot-zpor   # restart manual
```

### D.2. Termux (HP Android 24 jam)

```bash
pkg update && pkg upgrade -y
pkg install nodejs ffmpeg -y
cd bot-saya
npm install
node index.js
```

Biarkan HP tetap nyala, matikan mode hemat baterai untuk Termux, kunci Termux di recent apps.

**Anti mati di Termux:**

```bash
npm install -g pm2
pm2 start index.js --name bot-zpor
pm2 startup termux
```

### D.3. VPS (Ubuntu)

```bash
ssh root@IP-KAMU
apt update && apt install -y nodejs ffmpeg git
git clone https://github.com/zporskie/z-baileys.git bot
cd bot && npm install
# salin index.js kamu, lalu:
npm install -g pm2
pm2 start index.js --name bot-zpor
pm2 save && pm2 startup
```

### D.4. Screen / TMUX (sesi tetap jalan walau SSH ditutup)

```bash
apt install screen -y
screen -S bot
node index.js
# tekan: Ctrl+A lalu D (detach)
# balik lagi: screen -r bot
```

### D.5. Pterodactyl (hosting panel)

1. Buat server Node.js baru di panel
2. Upload file bot (index.js + package.json + folder lib/library)
3. Startup file: `index.js`
4. Klik **Start**
5. Lihat console untuk QR / pairing code

### D.6. Auto-restart internal (tanpa PM2)

Script reconnect di [Tutorial C](#-tutorial-c--first-run) sudah auto-reconnect. Tambahan watch mode:

```bash
node --watch index.js
```

---

## 🔧 Tutorial E — Update & Troubleshooting

### E.1. Update library

```bash
npm update @zporskie/z-baileys
# atau
npm install @zporskie/z-baileys@latest
```

### E.2. Reset session (ganti nomor / mulai dari nol)

```bash
rm -rf auth_info
node index.js
```

> Session HANYA tersimpan di folder `auth_info`. Tidak ada data yang dikirim ke mana pun.

### E.3. Error umum & solusinya

| Error | Arti | Solusi |
|-------|------|--------|
| `This package requires Node.js 20+` | Node kamu lama | Upgrade Node ke 20+ |
| `Connection Closed (410)` | Session kadaluarsa di server | Reconnect otomatis (sudah built-in) |
| `Connection Closed (401) loggedOut` | Nomor logout dari perangkat | Hapus `auth_info`, scan/pairing ulang |
| `Connection Closed (515)` | Mismatch versi WA server | Pastikan `fetchLatestBaileysVersion()`, reconnect |
| `Connection Closed (428)` | Restart koneksi | Normal, reconnect otomatis |
| `Sticker gagal / FFmpeg tidak ditemukan` | ffmpeg belum ada | Install: `apt install ffmpeg` / `pkg install ffmpeg` |
| `sharp belum ter-install` | Fitur gambar butuh sharp | `npm install sharp` |
| `Gagal init CallManager` | Modul VoIP belum ada | `npm install baileys-voip node-datachannel` |
| `snaptik.fi rate limit` | TikDl kena limit server | Tunggu sebentar, fallback otomatis ke tikwm |
| `Timeout / QR tidak muncul` | Koneksi lambat | Cek internet, coba `syncFullHistory: false` |
| `Prefer: 409 conflict` | Login di device lain bersamaan | Jangan dobel script 1 nomor yang sama |

### E.4. Support browser / OS

| Platform | Status |
|----------|--------|
| Ubuntu / Debian VPS | ✔️ Fully supported |
| Windows 10/11 | ✔️ Supported (butuh ffmpeg di PATH) |
| macOS | ✔️ Supported |
| Termux (Android) | ✔️ Supported |
| Pterodactyl panel | ✔️ Supported |
| Docker | ✔️ Supported |

Bisa dipakai dari browser apa pun untuk QR scanning (Chrome, Firefox, Safari, Edge).

### E.5. Lapor bug

Buka issue: https://github.com/zporskie/z-baileys/issues

Sertakan: versi Node (`node -v`), OS, versi library, log error lengkap.

---

## ❓ FAQ

**1. Apakah gratis?**
Ya. 100% gratis, lisensi MIT.

**2. Bisa dipakai bot multi device?**
Bisa. Library ini memang untuk WhatsApp multi-device (MD).

**3. Session disimpan di mana?**
Lokal saja — folder `auth_info`. Tidak dikirim ke server manapun.

**4. Apakah aman dari banned?**
Semua library pihak ketiga punya risiko. Kurangi risiko: jangan spam, gunakan delay antar pesan, jangan kirim massal, gunakan 1 nomor bot khusus.

**5. Kenapa harus Node 20+?**
Engine WhatsApp modern butuh fitur Node 20+. Library ini menolak jalan di versi lebih lama.

**6. Bisa CJS (require)?**
Bisa — ESM (`import`) dan CJS (`require`) dua-duanya didukung.

**7. Bisa bikin bot tanpa ngoding banyak?**
Bisa — lihat [Tutorial C](#-tutorial-c--first-run), copy script minimal, langsung jalan.

**8. TikDl-nya kena limit?**
Server utama snaptik.fi, kalau sibuk otomatis pindah ke tikwm. Kalau dua-duanya limit, tunggu 1-2 menit.

**9. CallPlayer butuh apa?**
`npm install baileys-voip node-datachannel` + ffmpeg. Tanpa itu, fitur telepon-musik tidak aktif (fitur lain tetap jalan).

**10. Beda sama Baileys biasa?**
Ini Baileys yang sudah diperluas: fungsi sticker, call, TikTok downloader, custom pairing, newsletter, group wrapper, rich message — semua sudah nempel di `sock`, tinggal pakai.

---

## 🏆 Credits

<div align="center">

| | |
|---|---|
| **Author & Maintainer** | [ZporSkie](https://github.com/zporskie) |
| **Baileys Core** | [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys) (MIT) |
| **Fork Base & Toolkit** | Community Baileys forks + [starforge](https://www.npmjs.com/package/@itsliaaa/starforge) |

**Powered by ZporSkie | @zporskie/z-baileys**

</div>

---

## 📄 License

MIT License — Copyright (c) 2026 **ZporSkie**

Lihat [LICENSE](./LICENSE) untuk detail lengkap.
