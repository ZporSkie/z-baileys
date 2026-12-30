<div align="center">

<img src="assets/banner.svg" alt="Z-Baileys — WhatsApp Web API Library by ZporSkie" width="100%">

# @zporskie/z-baileys

Library WhatsApp Web multi-device buatan Indonesia.
Sticker engine, pairing custom, newsletter, tema chat grup (fitur baru WA), status grup,
video note bulat, CekDevice/CekNomor, rich message dengan submessage, tombol interactive,
CallPlayer, TikDl — semua sudah satu paket, tinggal pakai.

</div>

<p align="center">
  <a href="https://www.npmjs.com/package/@zporskie/z-baileys"><img src="https://img.shields.io/npm/v/@zporskie/z-baileys?color=ff2d78&label=npm" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/@zporskie/z-baileys"><img src="https://img.shields.io/npm/dt/@zporskie/z-baileys?color=ff2d78" alt="downloads"></a>
  <a href="https://github.com/zporskie/z-baileys/stargazers"><img src="https://img.shields.io/github/stars/zporskie/z-baileys?color=ff2d78" alt="stars"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-ff2d78" alt="MIT"></a>
  <img src="https://img.shields.io/badge/node-%3E%3D20-ff2d78" alt="Node >= 20">
</p>

---

Gw nulis library ini karena bosen lihat bot WhatsApp pada pakai stack yang sama dan hasilnya ribet dipasang. Mau gw sederhanakan: satu `npm install`, langsung connect, dan semua fitur yang biasanya dicari orang — dari sticker sampai newsletter — udah nempel di `sock`.

Alur kerjanya gampang: buat koneksi, tangani event-nya, kirim pesan. Sisanya detail yang bisa dipelajari pelan-pelan lewat daftar isi di bawah.

<table>
<tr>
<td width="280">

<img src="assets/profile.svg" alt="ZporSkie" width="280">

</td>
<td valign="top">

### Developer

**ZporSkie** — [@zporskie](https://github.com/zporskie)

Seseorang yang lagi belajar jadi programmer, dan sambil belajar bikin library yang beneran kepakai.
Kritik, saran, dan pull request semuanya diterima di [halaman issues](https://github.com/zporskie/z-baileys/issues).

[github.com/ZporSkie](https://github.com/ZporSkie)

</td>
</tr>
</table>

## Daftar Isi

1. [Instalasi](#instalasi)
2. [Koneksi](#koneksi)
3. [Pesan Dasar](#pesan-dasar)
4. [Media Sender Cepat](#media-sender-cepat)
5. [Tipe Pesan & Protocol](#tipe-pesan--protocol)
6. [Interactive: Button, List, Carousel](#interactive-button-list-carousel)
7. [Rich Message (gaya AI)](#rich-message-gaya-ai)
8. [Sticker](#sticker)
9. [Group](#group)
10. [Newsletter / Channel](#newsletter--channel)
11. [Chat & Utilitas](#chat--utilitas)
12. [CallPlayer & TikDl](#callplayer--tikdl)
13. [Event Handler](#event-handler)
14. [Troubleshooting](#troubleshooting)
15. [Lisensi](#lisensi)

## Instalasi

```bash
npm install @zporskie/z-baileys
```

```js
// ESM (rekomendasi)
import makeWASocket from '@zporskie/z-baileys'

// CJS juga bisa
const makeWASocket = require('@zporskie/z-baileys').default
```

<details>
<summary>Prasyarat</summary>

Node.js 20 ke atas. Kalau mau proses sticker dari video atau gambar, install `sharp` di project bot (`npm install sharp`) dan pastikan `ffmpeg` ada di PATH — keduanya opsional, cuma dibutuhkan saat fitur terkait dipakai.

</details>

<details>
<summary>Kenapa package ini ringan?</summary>

Dependency runtime cuma dua: `ws` untuk koneksi dan `whatsapp-rust-bridge` untuk kriptografi. Semua utilitas internal (cache, antrian, ZIP, QR, deteksi media, waveform) sudah gw tulis ulang di [`@zporskie/starforge`](https://www.npmjs.com/package/@zporskie/starforge) — tanpa library pihak ketiga tambahan. Gak ada telemetry, gak ada request ke server lain.

</details>

## Koneksi

```js
import makeWASocket from '@zporskie/z-baileys'
import { useMultiFileAuthState, DisconnectReason } from '@zporskie/z-baileys'

async function connect() {
    const { state, saveCreds } = await useMultiFileAuthState('./session')

    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: false
    })

    sock.ev.on('creds.update', saveCreds)

    sock.ev.on('connection.update', ({ connection, lastDisconnect, qr }) => {
        if (qr) console.log('QR code dapet — tinggal render')
        if (connection === 'open') console.log('Connected:', sock.user.id)
        if (connection === 'close') {
            const code = lastDisconnect?.error?.output?.statusCode
            if (code !== DisconnectReason.loggedOut) {
                setTimeout(connect, 3000) // reconnect otomatis
            }
        }
    })

    return sock
}

connect()
```

<details>
<summary>Soal browser identity dan error pairing</summary>

Perhatian buat yang pernah kena: pairing code muncul, sudah dimasukin di HP, tapi koneksi gak pernah jadi. Itu hampir selalu karena `browser` di config diisi nama brand sendiri (misal `['BotKeren', 'Chrome', '1.0.0']`). Server WhatsApp cuma nerima identitas platform yang dia kenal, dan bakal diem-diem nolak registrasi device-nya.

Versi 2.1.0 sudah bener: default browser-nya identitas Chrome sah. Kalau mau ganti, pakai helper yang udah disediakan: `Browsers.macOS('Chrome')`, `Browsers.ubuntu('Firefox')`, atau `Browsers.appropriate('Chrome')` (ikut sistem operasi). Jangan pakai nama buatan sendiri di elemen pertama.

</details>

<details>
<summary>Pairing pakai nomor HP (tanpa scan QR)</summary>

```js
sock.ev.on('connection.update', async ({ connection }) => {
    if (connection === 'connecting') {
        // kode standar 8 karakter, ditampilkan rapi di terminal
        const code = await sock.PairRequest('6281234567890')
        console.log('Masukkan di HP:', code) // format otomatis ABCD-1234
    }
})
```

Mau kode pilihan sendiri? `sock.CustomPairRequest('6281234567890', { code: 'ZPOR2026' })` — harus tepat 8 karakter huruf besar atau angka, lalu diimpor sekali: `import { printPairCode } from '@zporskie/z-baileys'` kalau mau display kotaknya sendiri.

</details>

<details>
<summary>Kalau kena loggedOut (401)</summary>

Session udah dicabut dari HP (Perangkat Tertaut). Session file gak bisa dipakai lagi — hapus folder `session/` terus pairing ulang. Kode lain (410, 428, 515, timedOut) aman, tinggal reconnect seperti contoh di atas.

</details>

## Pesan Dasar

Semua lewat satu pintu: `sock.sendMessage(jid, content, options)`. Input media fleksibel — path file, URL, atau Buffer.

```js
const jid = '6281234567890@s.whatsapp.net'

// teks + reply + mention
await sock.sendMessage(jid, { text: 'Halo @user!' }, {
    quoted: msg,
    mentions: ['6289998765432@s.whatsapp.net']
})

// gambar, video, audio (ptt = voice note)
await sock.sendMessage(jid, { image: { url: './foto.jpg' }, caption: 'Kucing' })
await sock.sendMessage(jid, { video: './klip.mp4', caption: 'Gerakan' })
await sock.sendMessage(jid, { audio: { url: './vn.mp3' }, ptt: true })

// dokumen dengan nama file
await sock.sendMessage(jid, {
    document: { url: './laporan.pdf' },
    fileName: 'Laporan Bulanan.pdf',
    mimetype: 'application/pdf'
})
```

<details>
<summary>Detail media & opsi kirim</summary>

- `quoted` bisa pesan apa pun yang punya `key` — hasil reply bot jadi menempel di pesan itu.
- `mentions` array of JID; teks mention ditulis manual di `text` pakai `@nomor`.
- Video bulat (PTV) ala status: `{ video: './klip.mp4', ptv: true }`.
- Ada juga `viewOnce: true` untuk sekali lihat, atau pakai `sock.ViewOnce.send()` biar bisa download balik media view once yang masuk.

</details>

## Media Sender Cepat

Buat yang males nulis `{ image: { url: ... } }` tiap kali. Semua sender di bawah terima **path file, URL http(s), Buffer, atau stream** — tinggal panggil.

```js
// gambar + caption
await sock.sendImage(jid, './foto.jpg', 'Kucing oren')
await sock.sendImage(jid, 'https://contoh.com/foto.png', 'Dari URL')

// video & gif
await sock.sendVideo(jid, './klip.mp4', 'Gerakan')
await sock.sendGif(jid, './animasi.mp4', 'Loop terus')

// audio biasa vs voice note (PTT)
await sock.sendAudio(jid, './lagu.mp3')
await sock.sendVoice(jid, './vn.ogg')

// dokumen dengan nama file
await sock.sendDocument(jid, './laporan.pdf', 'Laporan Bulanan.pdf')

// otomatis deteksi jenis file (image/video/audio/dokumen)
await sock.sendFile(jid, './apapun.bin', 'silakan')

// link dengan preview rapi
await sock.sendLink(jid, 'https://zporskie.com', {
    text: 'cek ini -> https://zporskie.com',
    title: 'ZporSkie',
    description: 'Halaman utama'
})

// tag orang dalam teks
await sock.sendMention(jid, 'Hai @62812 apa kabar', ['6281234567890'])

// video note bulat — bentuk lingkaran seperti rekaman kamera depan
await sock.VideoNote('./rekaman.mp4', jid)
await sock.VideoNote('https://contoh.com/video.mp4', '6281234567890')
await sock.VideoNote('./rekaman.mp4', 'https://chat.whatsapp.com/AbCdEfGhIjKl') // link grup

// langsung dari link TikTok — lebih dari 60 detik otomatis dipotong dari awal
await sock.VideoNote('https://www.tiktok.com/@user/video/123456789', jid)
await sock.VideoNote('./videoPanjang.mp4', jid, { maxSeconds: 30 }) // atur sendiri batasnya
await sock.VideoNote('./video.mp4', jid, { maxSeconds: 0 })        // tanpa pemotongan
```

<details>
<summary>Detail masing-masing sender</summary>

- `sendImage(jid, source, caption, options)` — kirim gambar dengan caption. `options` menerima `quoted` dan opsi kirim lain.
- `sendVideo(jid, source, caption, options)` — video biasa.
- `sendGif(jid, source, caption, options)` — video dengan `gifPlayback: true`, tampil sebagai GIF di chat.
- `sendAudio(jid, source, options)` — audio biasa; `options.ptt = true` kalau mau jadi voice note.
- `sendVoice(jid, source, options)` — otomatis PTT (voice note ala tombol mikrofon).
- `sendDocument(jid, source, filename, caption, options)` — dokumen dengan nama file.
- `sendFile(jid, source, caption, options)` — baca file, deteksi mime dari isinya, kirim sesuai jenisnya (gambar, video, audio, atau dokumen). Pakai ini kalau jenis file nggak pasti.
- `sendLink(jid, url, options)` — teks dengan preview halaman. `options`: `text`, `title`, `description`, `thumbnail` (Buffer), `disablePreview: true` buat link polos. Balik `extendedTextMessage` dengan `matched-text` url.
- `sendMention(jid, text, users, options)` — `users` array nomor atau JID; nomor otomatis diubah ke `@s.whatsapp.net`.
- `VideoNote(source, tujuan, options)` — **pesan video instan bulat** (video note). Sumber bisa path/URL/Buffer/**link TikTok** (diunduh otomatis tanpa watermark lewat `TikDl`); tujuan bisa nomor, JID, link undangan grup, atau JID newsletter — link grup di-resolve otomatis. `options`: `seconds`, `width`, `height`, `jpegThumbnail`, `caption`, `quoted`, `maxSeconds`. Video note resmi maksimal 60 detik — video yang lebih panjang otomatis dipotong dari awal dengan ffmpeg (stream copy, cepat); atur `maxSeconds` sendiri atau isi `0` buat matikan pemotongan. Durasi & ukuran video dibaca otomatis dari isi file MP4 (tanpa ffmpeg), jadi bubble bulatnya langsung tampil benar di HP penerima. Kalau lebih nyaman urutan `(jid, source)`, pakai alias `sendVideoNote(jid, source)`.
- Semua fungsi balik promise hasil `sendMessage` — bisa di-`await` atau di-chain.

</details>

## Tipe Pesan & Protocol

Bagian ini fungsi-fungsi pesan yang sebelumnya harus diracik manual lewat `sendMessage`. Sekarang tinggal satu panggilan.

### Polling & Kuis

```js
// poll pilihan tunggal
await sock.Poll(jid, {
    name: 'Mabar jam berapa?',
    values: ['19.00', '20.00', '21.00'],
    selectableCount: 1
})

// boleh pilih lebih dari satu
await sock.Poll(jid, {
    name: 'Toping nasi goreng?',
    values: ['Telur', 'Sosis', 'Keju', 'Ayam'],
    selectableCount: 2,
    canAddOption: true,      // voter boleh nambah opsi
    hideVoter: true,         // nama voter disembunyiin
    endDate: '2027-01-10'    // otomatis tutup
})

// kuis dengan jawaban benar (tampil sebagai quiz interaktif)
await sock.Quiz(jid, {
    name: 'Ibukota Indonesia?',
    values: ['Bandung', 'Jakarta', 'Surabaya'],
    correctAnswer: 'Jakarta'
})
```

<details>
<summary>Bedanya Poll dan Quiz</summary>

Poll biasa pakai `pollCreationMessage`. Quiz otomatis pakai `pollCreationMessageV5` dengan `correctAnswer`, jadi di HP tampil sebagai kuis dengan animasi jawaban benar/salah. Keduanya butuh `messageSecret` internal — udah ditangani otomatis, tinggal panggil.

Kalau mau kirim poll ke channel/announcement group, tambahin `toAnnouncementGroup: true` (pakai versi V2 yang dipakai channel).

</details>

### Lokasi & Lokasi Live

```js
// pin lokasi biasa
await sock.Location(jid, {
    latitude: -6.175392,
    longitude: 106.827153,
    name: 'Monas',
    address: 'Jakarta Pusat'
})

// lokasi live — di HP muncul sebagai "berbagi lokasi langsung"
await sock.LiveLocation(jid, {
    latitude: -6.175392,
    longitude: 106.816666,
    caption: 'OTW 15 menit ya',
    accuracyInMeters: 15,
    speedInMps: 4,
    heading: 90
})
```

<details>
<summary>Cara update posisi live location</summary>

Lokasi live WhatsApp itu sebenarnya berurutan: setiap pergerakan dikirim sebagai pesan baru dengan `sequenceNumber` naik dan JID-nya sama. Kirim `sock.LiveLocation` beberapa kali dengan `sequenceNumber: 1, 2, 3...` dan koordinat terbaru, maka bubble di HP bakal nge-track pergerakan, bukan numpuk jadi banyak pin.

</details>

### Kontak & vCard

```js
// satu kontak
await sock.Contact(jid, {
    name: 'ZporSkie',
    number: '6281234567890',
    organization: 'ZporMF'
})

// beberapa kontak sekaligus
await sock.Contacts(jid, [
    { name: 'Budi', number: '628111222333' },
    { name: 'Sinta', number: '628444555666' }
])
```

<details>
<summary>Format di belakangnya</summary>

vCard 3.0 dibangun otomatis dari nama + nomor + organisasi. Kalau butuh vCard custom (foto, beberapa nomor, email), tetap bisa lewat jalur mentah: `sock.sendMessage(jid, { contacts: { displayName, contacts: [{ vcard }] } })`.

</details>

### Reaksi, Edit, Hapus, Forward

```js
// reaksi emoji ke sebuah pesan
await sock.React(jid, msg.key, '❤️')

// edit pesan sendiri
const sent = await sock.sendMessage(jid, { text: 'Halo!' })
await sock.Edit(jid, sent.key, { text: 'Halo! (typo udah dibenerin)' })

// hapus / unsend
await sock.sendMessage(jid, { delete: sent.key })

// forward ke chat lain
await sock.Forward(targetJid, msg)
```

<details>
<summary>Catatan edit & delete</summary>

Hanya pesan dari bot sendiri (`fromMe`) yang bisa diedit atau dihapus. `Edit` nerima content pesan baru lengkap (bukan cuma teks — bisa ganti jadi gambar juga). `Forward` aman untuk pesan media: thumbnail dan forwarding score ditangani otomatis.

</details>

### Album

```js
await sock.Album(jid, [
    { image: { url: './foto1.jpg' } },
    { image: { url: './foto2.jpg' } },
    { video: { url: './klip3.mp4' } }
])
```

<details>
<summary>Aturan album</summary>

Minimal 2 media, maksimal lumayan banyak (WA mentokin 30-an). Campur gambar dan video boleh. Di HP penerima muncul sebagai album geser satu bubble, bukan chat banjir. Caption per-item bisa nempel di masing-masing object media.

</details>

### Event / Acara

```js
await sock.Event(jid, {
    name: 'Nonton Bareng',
    description: 'Maraton film sampai subuh',
    startDate: '2027-01-15T19:00:00+07:00',
    endDate: '2027-01-15T23:00:00+07:00',
    location: { name: 'Markas ZporMF' },
    extraGuestsAllowed: 2
})
```

<details>
<summary>Event + call link</summary>

Kalau `call: 'audio'` atau `call: 'video'` diisi, event jadi acara terjadwal dengan link panggilan WhatsApp yang kebentuk otomatis (`scheduledCallCreationMessage`). Cocok buat bot komunitas yang sering ngadain voice note bareng.

</details>

### Pin, Keep, dan Status

```js
// pin pesan di chat selama 24 jam
await sock.Pin(jid, msg.key, 86400)
await sock.Unpin(jid, msg.key)

// "simpan di chat" — pesan gak ikut kehapus walau ephemeral aktif
await sock.Keep(jid, msg.key)
await sock.Unkeep(jid, msg.key)

// story / status — ke semua kontak atau kontak pilihan
await sock.Status({ image: { url: './poster.jpg' }, caption: 'Bot online!' })
await sock.Status({ text: 'halo semua' }, ['628111222333@s.whatsapp.net'])
```

<details>
<summary>Soal status</summary>

`Status(content)` tanpa argumen kedua = tayang ke semua kontak. Berikan array JID kalau mau dibatasi ke beberapa orang saja — WhatsApp butuh daftar penerima eksplisit untuk status terenkripsi, dan itu diurus otomatis di belakang. Kirim sebagaimana biasa (teks/gambar/video), delay antar penerima sudah dibawa defaultnya.

</details>

### Tema Chat & Wallpaper (fitur baru WA)

Set warna dan wallpaper yang dilihat **semua orang** di sebuah chat/grup — fitur terbaru WhatsApp.

```js
// warna solid tema
await sock.sendMessage(groupJid, {
    chatTheme: { colorScheme: 'Royal-Blue' }
})

// wallpaper warna solid (mode terang & gelap terpisah)
await sock.sendMessage(groupJid, {
    chatTheme: {
        wallpaper: { type: 'solid', color: { light: '#CCEBDC', dark: '#587D6B' } }
    }
})

// wallpaper bawaan WhatsApp / wallpaper animasi
await sock.sendMessage(groupJid, {
    chatTheme: { wallpaper: { type: 'stock', id: 'wallpaper_sunset_001', dim: 0.2 } }
})
await sock.sendMessage(groupJid, {
    chatTheme: { wallpaper: { type: 'animated', id: 'aurora' } }
})

// pakai gambar sendiri sebagai wallpaper (diunggah otomatis)
await sock.sendMessage(groupJid, {
    chatTheme: { wallpaper: { type: 'custom', image: { url: './wallpaper.jpg' }, dim: 0.1 } }
})

// cara cepat + hapus tema
await sock.Group.theme(groupJid, { colorScheme: 'Emerald' })
await sock.Group.removeTheme(groupJid)
```

<details>
<summary>Aturan mainnya</summary>

- Di grup yang info-nya cuma bisa diedit admin, **kamu harus admin** — ponsel anggota lain diam-diam mengabaikan tema dari non-admin.
- Nama warna: `Royal-Blue`, `Pearl-Indigo`, `Dark-Cerulean`, `Tyrian-Purple`, `Dune-Mono`, `Sunset-Orange`, `Charcoal-Green`, `Merino-Teal`, `Persian-Plum`, `Brown`, `Cream`, `Emerald`, `Lemon`, `Lime`, `Pink`, `Red`, `Sunrise-Orange`, `Warm-Yellow`, plus `Default` & `WhatsApp-Green`. Tambahkan `@Tonal` / `@Minimal` untuk varian, mis. `Royal-Blue@Tonal`.
- Wallpaper `stock` baca ID kayak `wallpaper_sunset_001` (ganti `sunset` dengan `copper_blue`, `neon_dusk`, `fresh_rose`, `night`, `space`, dll). Yang `animated`: `gradient`, `iridescent`, `aurora`, `lavaLamp`.
- Tema terbaru selalu menang, dan Android mengabaikan tema yang lebih dari 5 menit di depan jam ponsel — jaga jam server tetap akurat.
- WhatsApp Web tidak menampilkan tema; ini tampil di ponsel. Channel, status, dan broadcast list gak punya tema — bakal error 400.
- Saat **menerima** perubahan tema, dengarkan event `chat-theme.update`:

```js
sock.ev.on('chat-theme.update', ({ id, author, timestamp, theme }) => {
    console.log(`${author} ganti tema chat ${id}:`, theme)
    // theme = null kalau temanya dihapus
})
```

</details>

### Status Grup (SW GC)

Status yang tayang khusus untuk anggota grup — bukan status biasa.

```js
// teks
await sock.GroupStatus(groupJid, { text: 'halo anggota grup!' })

// media / poll — format sama seperti sendMessage
await sock.GroupStatus(groupJid, { image: { url: './poster.jpg' }, caption: 'info acara' })
await sock.GroupStatus(groupJid, {
    poll: { name: 'Kumpul kapan?', values: ['Jumat', 'Sabtu'], selectableCount: 1 }
})

// dengan audiens status (privasi status khusus)
await sock.GroupStatus(groupJid, { text: 'halo' }, {
    statusAudience: { listName: 'Besties', listEmoji: '💜' }
})
```

<details>
<summary>Detail teknis</summary>

Ini membungkus pesan apa pun ke `groupStatusMessageV2` + menyetel `contextInfo.isGroupStatus`, yang membuat lapisan relay menempelkan node `<meta is_group_status="true">` ke stanza — persis yang dicari klien resmi. Penggayaan teks status (warna latar `backgroundColor`, `textColor`, `font`) tetap jalan lewat opsi kirim. `statusAudience` menyetel `contextInfo.statusAudienceMetadata` untuk audiens status. Harus dikirim ke JID grup.

</details>

### Produk Katalog

```js
await sock.Product(jid, {
    productId: '1234567890',
    productImageId: 'img_123',
    title: 'Hoodie ZporSkie',
    description: 'Bahan premium, jahitan rapi',
    price: 199000,
    currency: 'IDR',
    businessOwnerJid: '6281234567890@s.whatsapp.net'
})
```

<details>
<summary>Prasyarat produk</summary>

Akun harus sudah punya katalog bisnis (setidaknya satu produk + gambar produk di katalog). `productId` dan `productImageId` diambil dari katalog akun — bisa dilihat lewat API catalog WhatsApp Business. Ini wrapper `productMessage`, jadi formatnya ngikut standar WhatsApp.

</details>

### Order, Invoice & Pembayaran

```js
// kartu order dari katalog bisnis
await sock.Order(jid, {
    title: 'Order #1024',
    itemCount: 2,
    amount: 350000,
    currency: 'IDR',
    message: 'Pesan: 1 hoodie, 1 topi',
    thumbnail: thumbBuffer
})

// invoice dengan lampiran gambar/PDF
await sock.Invoice(jid, './struk.png', 'Tagihan Desember')

// minta pembayaran ke lawan chat
await sock.PaymentRequest(jid, {
    from: '6281234567890@s.whatsapp.net',
    amount: 25000,
    currency: 'IDR',
    note: 'Bayar bulan ini ya'
})

// undang lawan chat pakai Payments WhatsApp
await sock.PaymentInvite(jid, 1)
```

<details>
<summary>Catatan fitur pembayaran</summary>

- `Order` butuh `thumbnail` berupa **Buffer** (gambar kecil), dan hasilnya `orderMessage` — kartu order katalog ala WhatsApp Business. Status default `INQUIRY` (2), bisa diisi sendiri lewat `status`/`surface`.
- `Invoice` butuh lampiran **gambar atau PDF**; kalau bukan dua-duanya, fungsi melempar error sebelum kirim.
- `PaymentRequest` — `amount` dalam satuan penuh (25000 = 25.000). `expiryTimestamp` default 24 jam.
- `PaymentInvite` `serviceType`: 1 Xendit, 2 UPI, 3 Novi. Fitur pembayaran WhatsApp di beberapa negara bisa dimatikan server — kalau pesan nggak nongol, berarti fiturnya belum tersedia di region akun.

</details>

### Invite Grup

```js
// minta link invite, terus kirim kartu undangan beneran
const code = await sock.Group.invite(groupJid)
await sock.sendMessage(jid, {
    groupInvite: {
        jid: groupJid,
        subject: 'Grup Kumpul',
        inviteCode: code,
        text: 'Yo gabung!'
    }
})
```

<details>
<summary>Kenapa lewat kartu, bukan link mentah</summary>

Kartu undangan (`groupInviteMessage`) tampil sebagai bubble khusus dengan tombol "Gabung" — tinggal sekali tap. Link `chat.whatsapp.com/...` mentah masih works tapi kelihatan kurang rapi dan gak otomatis nge-preview nama grup. Thumbnail grup ikut ke-load otomatis kalau bisa diambil.

</details>

## Interactive: Button, List, Carousel

Tiga tipe pesan interaktif di WhatsApp. Ini **bukan** rich message AI — bedanya: interactive nempel tombol/list di bubble biasa. Lihat bagian [Rich Message](#rich-message-gaya-ai) untuk yang versi AI.

### Card & WhatsApp Flows

`sock.Card` versi fleksibel dari Button — dan `sock.Flow` buat nampilin **WhatsApp Flows** (form bisnis interaktif) langsung di dalam chat.

```js
// Card biasa — sama seperti Button tapi lebih ringkas
await sock.Card(jid, {
    text: 'Silakan pilih aksi',
    footer: 'ZporMF Bot',
    buttons: [
        { text: 'Menu Utama', id: 'menu' },
        { text: 'Buka Website', url: 'https://zporskie.com' }
    ]
})

// Card dengan header gambar
await sock.Card(jid, {
    title: 'Promo Hari Ini',
    subtitle: 'Diskon 50%',
    image: './promo.jpg',
    caption: 'Berlaku sampai besok',
    footer: 'S&K berlaku',
    buttons: [{ text: 'Salin Kode', copy: 'ZPOR50' }]
})

// WhatsApp Flows — form interaktif dari Meta Business
await sock.Flow(jid, {
    text: 'Isi data dulu ya',
    flowId: '1234567890',
    cta: 'Isi Form',
    screen: 'MAIN'
})

// tombol native mentah — buka semua kemampuan WhatsApp
const btn = sock.FlowButton('flow', {
    flow_id: '1234567890',
    flow_cta: 'Pesan Sekarang',
    flow_action: 'navigate'
})
```

<details>
<summary>Detail Card, Flow & tombol native</summary>

- `sock.Card(jid, card, options)` — semua field `Button` didukung: `text`/`title`+`caption`+`subtitle`/`footer`/`image`/`video`/`document`/`thumbnail`/`audioFooter`/`offerText`/`optionText`/`bizJid`/`shopSurface`.
- `sock.FlowButton(name, params)` — bikin tombol native mentah. Nama yang umum: `quick_reply`, `cta_url`, `cta_copy`, `cta_call`, `single_select`, `flow`, `catalog`, `wa_payment`. Params-nya bebas sesuai nama tombol — yang di-serialize jadi `buttonParamsJson`.
- `sock.Flow(jid, opts)` — shortcut tombol `flow`: `flowId` wajib (dari Meta Business Manager), `cta` teks tombol, `action` default `navigate`, `screen` default `MAIN`, `data` payload awal, `successUrl` balik ke flow setelah selesai. Tambah `extraButtons` kalau mau tombol lain di kartu yang sama.
- WhatsApp Flows butuh endpoint HTTPS yang terverifikasi Meta — detailnya di dokumentasi Flows. Tanpa itu tombol tetap muncul tapi formnya gak kebuka.

</details>

### Button

```js
await sock.Button(jid, {
    text: 'Mau lanjut kemana?',
    footer: 'ZporMF Bot',
    buttons: [
        { id: 'ok', text: 'Gas' },
        { url: 'https://github.com/zporskie/z-baileys', text: 'Buka GitHub' },
        { copy: 'PROMO50', text: 'Copy Kode Promo' },
        { call: '6281234567890', text: 'Telepon CS' }
    ]
})

// tombol salin kode sekali panggil — teks + satu tombol cta_copy
await sock.CopyCode(jid, 'Kode voucher kamu:', 'ZPOR50', { buttonText: 'Salin Kode' })
```

<details>
<summary>Semua jenis tombol & variasi</summary>

- `{ id, text }` — quick reply, id-nya balik lagi di event `messages.upsert` sebagai `nativeFlowResponseMessage`
- `{ url, text }` — tombol buka link
- `{ copy, text }` — tombol copy teks ke clipboard
- `{ call, text }` — tombol telepon
- `{ sections, text }` — tombol yang buka single-select sheet (isinya sama kayak List)

Dengan media: ganti `text` jadi `image/video + caption`, header otomatis pindah ke medianya. Ada dua fitur ekstra yang jarang dipakai tapi ada kalanya perlu: `offerText` (badge penawaran waktu terbatas) dan `optionText` (bottom sheet opsi tambahan) — tinggal tambahkan di object-nya.

</details>

### List

```js
await sock.List(jid, {
    title: 'Menu Utama',
    text: 'Pilih fitur yang mau dipakai:',
    buttonText: 'PILIH MENU',
    footer: 'ZporMF Bot',
    sections: [{
        title: 'Fitur',
        rows: [
            { title: 'Sticker', rowId: 'sticker', description: 'Bikin sticker dari foto' },
            { title: 'TikTok DL', rowId: 'tiktok', description: 'Download video TikTok' },
            { title: 'Cek Harga', rowId: 'harga', description: 'Lihat daftar harga' }
        ]
    }]
})
```

<details>
<summary>Soal pilihan list</summary>

List cuma muncul di HP (WhatsApp Web/Desktop gak support kirim list, hanya nerima). `rowId` itulah yang dikirim balik waktu user milih — jadi bikin rowId yang enak di-switch-case. Bisa lebih dari satu section, masing-masing punya judul sendiri.

</details>

### Carousel

```js
await sock.Carousel(jid, {
    text: 'Pilih produk:',
    footer: 'Geser kartu ke samping',
    cards: [
        {
            image: { url: './produk1.jpg' },
            caption: 'Kaos ZporSkie — Rp99.000',
            nativeFlow: [{ id: 'beli-1', text: 'Beli' }]
        },
        {
            image: { url: './produk2.jpg' },
            caption: 'Hoodie — Rp199.000',
            nativeFlow: [
                { id: 'beli-2', text: 'Beli' },
                { url: 'https://zporskie.com', text: 'Detail' }
            ]
        }
    ]
})
```

<details>
<summary>Aturan kartu carousel</summary>

Tiap kartu **wajib** punya media (image/video/product) — kartu teks doang bakal ditolak engine. `nativeFlow` di tiap kartu formatnya sama kayak tombol Button. Kartu juga bisa pakai `title` dan `subtitle` sebagai header di atas media. Di HP penerima, kartu digeser horizontal, maksimal sekitar 12 kartu (lebih dari itu berat).

</details>

## Rich Message (gaya AI)

Ini bagian yang sering dicampur-campur sama tombol, jadi gw pisahin jelas: **Rich message itu bubble khusus ala jawaban Meta AI** — kode dengan syntax highlight, tabel rapi, sitasi bernomor, gambar inline — dikirim lewat jalur `richResponseMessage` yang dibungkus jadi pesan AI. Beda total dari Button/List/Carousel di atas.

Ada tiga tingkat pemakaian.

### Rich sederhana — teks, kode, tabel

```js
// bubble teks biasa tapi gaya AI
await sock.Rich(jid, {
    header: 'Info Update',
    text: 'Versi 2.1.0 sudah rilis.',
    footer: 'ZporSkie'
})

// kode dengan highlight otomatis
await sock.Rich(jid, {
    header: 'Cara Install',
    code: 'npm install @zporskie/z-baileys',
    language: 'bash'
})

// tabel — baris pertama otomatis jadi header
await sock.Rich(jid, {
    header: 'Daftar Harga',
    table: [
        ['Paket', 'Harga'],
        ['Basic', 'Gratis'],
        ['Premium', 'Rp50.000']
    ]
})
```

<details>
<summary>Format yang benar</summary>

- `code` itu **string** satu blok kode (bukan array). `language` isi nama bahasa (`javascript`, `python`, `bash`, dll) — tokenizer keyword-nya udah built in.
- `table` itu **array of arrays**: `[[kolom...], [kolom...]]`. Baris pertama dianggap header; kalau gak mau header, tambahin `noHeading: true`.
- `disclaimer` nambahin teks disclaimer kecil di bawah bubble.
- Setiap kartu rich otomatis membawa **submessage** (teks / kode / tabel versi polos) yang tetap kebaca walau kartunya belum diunduh.

</details>

<details>
<summary>Biar kartunya langsung tampil tanpa diunduh</summary>

`Rich` dan `AIRich` sekarang mengirim **dua stanza**: kartunya, lalu satu suntingan `protocolMessage` tipe 14 yang membawa isi yang sama. Suntingan kedua inilah yang membuat kartu langsung tergambar penuh di ponsel tanpa menunggu unduhan. Perilaku ini default; matikan dengan `options.bypassDownload = false` kalau cuma mau stanza pertama. Library juga **tidak lagi menempelkan proof verifikasi palsu** — proof palsu bikin status verifikasi pesan jadi FAILED dan kartunya malah disembunyikan (cuma judul) di HP yang gerbangnya aktif.

</details>

### Rich lanjutan — susunan bebas

```js
await sock.Rich(jid, {
    richResponse: [
        { text: 'Halo! Ini laporan harian bot.' },
        { code: 'const online = 42', language: 'javascript' },
        { inlineImage: 'https://files.catbox.moe/graf.jpg', imageText: 'Grafik user aktif', alignment: 'CENTER' },
        { table: [['Hari', 'Pesan'], ['Sen', '120'], ['Sel', '180']] },
        { text: 'Sumber data di bawah ya' },
        { links: [{ text: 'Statistik lengkap', url: 'https://zporskie.com', title: 'Dashboard' }] }
    ],
    disclaimer: 'Data realtime'
})
```

<details>
<summary>Komponen yang tersedia</summary>

Array `richResponse` itu submessage berurutan, tiap item salah satu dari: `text`, `code`, `inlineImage` (gambar di tengah bubble, ada `alignment: LEFT/CENTER/RIGHT`), `table`, `links` (sitasi bernomor — angka kecil di teks yang bisa ditekan), `latex` (rumus), `items` (carousel konten). Urutan item = urutan tampil. Semua digabung jadi satu bubble panjang ala jawaban AI.

</details>

### AIRich — kontrol penuh ala Meta AI

```js
import { AiSections } from '@zporskie/z-baileys'

// cukup ikon "AI sedang berpikir"
await sock.AIIcon(jid, 'Bot lagi nyusun jawaban...')

// susunan bebas pakai sections
await sock.AIRich(jid, [
    AiSections.text('Halo! Aku bot berbasis **AI**.'),
    AiSections.code('npm install @zporskie/z-baileys', 'bash'),
    AiSections.gridImages([
        { url: 'https://files.catbox.moe/a.jpg' },
        { url: 'https://files.catbox.moe/b.jpg' },
        { url: 'https://files.catbox.moe/c.jpg' }
    ]),
    AiSections.table('Nilai Ujian', [['Nama', 'Nilai'], ['Budi', '90'], ['Sinta', '95']]),
    AiSections.citation('Menurut dokumentasi resmi', [
        { url: 'https://github.com/zporskie/z-baileys', title: 'Z-Baileys Docs', name: 'GitHub' }
    ]),
    AiSections.divider(),
    AiSections.actionList([
        { title: 'Download Library', url: 'https://github.com/zporskie/z-baileys' },
        { title: 'Lihat Changelog' }
    ])
], { title: 'ZporAI', footer: 'Powered by ZporSkie' })
```

<details>
<summary>Daftar AiSections lengkap</summary>

- `text(t)` — paragraf markdown
- `code(code, language)` — blok kode + tombol salin; kode pendek dapat highlight penuh, kode panjang dikirim sebagai satu blok utuh
- `image(url)` — gambar tunggal
- `gridImages(images)` — grid gambar fleksibel
- `table(title, rows)` — tabel dengan judul
- `citation(text, sources)` — teks dengan sitasi bernomor yang bisa ditekan
- `divider()` — garis pemisah
- `spacer(n)` — jarak kosong
- `thinking(title)` — indikator berpikir dengan spinner
- `actionList(rows)` — daftar tindakan dengan ikon

Section teks otomatis diberi submessage tipe 2, kode tipe 5 (lengkap dengan `codeBlocks` buat tombol salin kode), dan tabel tipe 4 — jadi isinya tetap kebaca walau penerima belum mengunduh kartunya.

Soal kode panjang: kode di atas 6000 karakter tidak dipecah per token lagi tapi dikirim sebagai satu blok utuh — pola yang sama dipakai payload asli buat kode polos. Ukuran pesannya jadi jauh lebih kecil (kode 12KB yang tadinya membengkak jadi pesan ~294KB sekarang cukup ~67KB), jadi kode ribuan baris tetap muat di kartu dan tombol salinnya tetap menyalin seluruh isi. Mau kode lebih pendek tetap full highlight? Itu otomatis — batasnya ada di konstanta `CODE_TOKEN_LIMIT`.

Perbedaan `AIRich` vs `Rich`: keduanya menghasilkan bubble AI yang sama, tapi `AIRich` pakai helper sections (lebih enak disusun programatis + bisa diberi title bubble), sedangkan `Rich` lebih deklaratif satu object. Pilih yang paling nyaman.

</details>

<details>
<summary>Perlu bot harus online dulu?</summary>

Iya. `AIRich` dan `AIIcon` butuh `sock.user.id` terisi (artinya koneksi sudah `open`), karena pesan AI harus di-relay dengan identitas user. Kalau dipanggil sebelum connect, bakal dilempar error jelas — tangani aja di event handler setelah `connection === 'open'`.

</details>

## Sticker

```js
// gambar apa pun (jpg/png/webp) jadi sticker webp 512x512 + EXIF
const webp = await sock.Sticker('./foto.jpg', {
    pack: 'Sticker Saya',
    author: 'ZporMF',
    emojis: ['❤️', '🔥']
})

await sock.sendMessage(jid, { sticker: webp })
```

```js
// sticker animasi dari video / GIF
const gif = await sock.StickerGif('./klip.mp4')

// sticker + suara (dua file dikirim berpasangan)
const hasil = await sock.StickerAudio('./klip.mp4', './audio.mp3')
await sock.sendMessage(jid, { sticker: hasil.sticker })
await sock.sendMessage(jid, { audio: hasil.sound, ptt: true })

// shortcut sekali kirim — input bisa path, URL, Buffer, atau pesan berisi media
await sock.sendSticker(jid, './foto.jpg', { quoted: msg })
await sock.sendSticker(jid, msg) // langsung dari pesan yang di-reply
```

<details>
<summary>Kebutuhan sistem</summary>

Gambar butuh `sharp` (`npm install sharp`, opsional peer dependency — begitu ada, otomatis kepakai). Video/GIF/suara butuh `ffmpeg` di PATH. Kalau dua-duanya gak ada, sticker dari Buffer webp mentah tetap jalan (cuma lewat EXIF saja). Packname & author default `ZporSkie`, bisa diganti per-panggilan lewat options.

</details>

## Group

```js
const Group = sock.Group

await Group.create('Grup Bot', ['628111@s.whatsapp.net', '628222@s.whatsapp.net'])
const meta = await Group.metadata(groupJid)
const semuaAdmin = await Group.admins(groupJid)

await Group.add(groupJid, ['628333@s.whatsapp.net'])
await Group.kick(groupJid, ['628222@s.whatsapp.net'])
await Group.promote(groupJid, ['628111@s.whatsapp.net'])
await Group.demote(groupJid, ['628111@s.whatsapp.net'])

const link = await Group.invite(groupJid)
await Group.join('https://chat.whatsapp.com/xxxxx')
await Group.revokeInvite(groupJid)
await Group.leave(groupJid)

// tema chat grup (fitur baru WA) — lihat seksi "Tema Chat & Wallpaper"
await Group.theme(groupJid, { colorScheme: 'Emerald' })
await Group.removeTheme(groupJid)

// status khusus anggota grup (SW GC)
await Group.status(groupJid, { text: 'halo grup!' })
```

<details>
<summary>Update setting & pesan sementara</summary>

`Group.update(jid, { announce: true })` kunci grup jadi admin-only; `{ restrict: true }` cuma admin yang bisa edit info. Setting lain: `{ name, desc, subject }`. Buat ephemeral per grup: `sock.Chat.presence` beda lagi — pakai `sock.sendMessage(groupJid, { disappearingMessagesInChat: 604800 })` (detik).

</details>

## Newsletter / Channel

```js
const NL = sock.Newsletter // alias: sock.Channel

const ch = await NL.create('Berita ZporMF', 'Update harian bot')
await NL.follow('123@newsletter')
await NL.send('123@newsletter', { text: 'Halo subscribers!' })
const data = await NL.metadata('123@newsletter')
const pesan = await NL.messages('123@newsletter', 20)
await NL.react('123@newsletter', serverId, '❤️')
const subs = await NL.subscribers('123@newsletter')

await NL.updateName('123@newsletter', 'Berita Baru')
await NL.updateDescription('123@newsletter', 'Deskripsi baru')
await NL.mute('123@newsletter')   // notifikasi senyap
await NL.delete('123@newsletter')
```

<details>
<summary>Soal newsletter</summary>

JID newsletter bentuknya `nomor@newsletter`, bukan `@g.us`. `serverId` untuk react itu ID internal pesan newsletter — bukan ID pesan biasa — dan bisa diambil dari event `messages.upsert` pesan newsletter. Komentar di pesan newsletter juga bisa dibaca; formatnya sedikit beda dan sudah dinormalisasi sama library.

</details>

## Chat & Utilitas

```js
const Chat = sock.Chat

await Chat.read(msg)                 // centang biru
await Chat.typing(jid)               // status "menulis..."
await Chat.recording(jid)            // status "merekam..."
await Chat.stopTyping(jid)           // balik ke biasa
await Chat.presence(jid, 'available') // ubah presence manual
await Chat.block(jid)
await Chat.unblock(jid)
const picUrl = await Chat.profilePicture(jid, 'image') // 'preview' untuk versi kecil
```

<details>
<summary>View Once & RVO</summary>

```js
// kirim sekali lihat
await sock.ViewOnce.send(jid, { image: { url: './rahasia.jpg' }, caption: 'lihat cepat' })

// bongkar view once yang masuk (download balik medianya)
const info = sock.ViewOnce.info(msg)
const { buffer, type, mimetype } = await sock.ViewOnce.download(msg)

// RVO alias praktis — balas pesan view once dengan isinya yang sudah kebuka
await sock.RVO.reply(jid, msgViewOnce) // atau sock.RVO.reply(msgViewOnce) balik ke chat asalnya
const hasil = await sock.RVO.download(msgViewOnce)

// pesan hilang otomatis (7 hari = 604800 detik)
await sock.Ephemeral.send(jid, { text: 'ini hilang sendiri' }, { expiration: 604800 })
```

`Ephemeral.send` membungkus pesan jadi `ephemeralMessage` per pesan — tanpa mengubah setting chat. `sock.RVO` punya semua method `ViewOnce` (`send`, `sendExtension`, `info`, `download`, `resend`, `reply`) — pilih nama yang paling nyaman.

</details>

### CekDevice & CekNomor

```js
// profil perangkat seseorang, real-time lewat direktori WhatsApp
const device = await sock.CekDevice('6281234567890')
console.log(device)
// {
//   jid: '6281234567890@s.whatsapp.net',
//   exists: true, lid: '12345@lid',
//   about: 'Sibuk', business: false,
//   devices: [
//     { id: 0, role: 'phone',    isHosted: false },
//     { id: 1, role: 'companion', isHosted: false }
//   ],
//   deviceCount: 2, phoneDeviceFound: true
// }

// sekalian deteksi platform dari ID pesannya
const device2 = await sock.CekDevice('6281234567890', { message: msg })
// device2.platform -> 'android' | 'ios' | 'web' | 'desktop'

// cek nomor: aktif, daur ulang, banned, bisnis lengkap, foto profil — semua data valid dari server
const cek = await sock.CekNomor('6281234567890')
console.log(cek)
// {
//   jid, number, exists: true, registered: true,
//   recycled: false, banned: false, history: 'known',
//   lid: '12345@lid', lidChanged: false,
//   about: 'Sibuk', aboutSetAt: 1700000000,
//   business: {                          // null kalau bukan akun bisnis
//     description: 'Toko kue sejak 2019',
//     email: 'halo@tokokue.id',
//     address: 'Jl. Mawar 1, Bandung',
//     category: 'Food & Beverage', categories: [...],
//     websites: ['https://tokokue.id'], businessHours: { ... }
//   },
//   profilePhoto: 'https://pps.whatsapp.net/...', // null kalau di privat
//   devices: [
//     { id: 0, role: 'phone', isHosted: false },
//     { id: 1, role: 'companion', isHosted: false }
//   ],
//   deviceCount: 2, checkedAt: '...'
// }

// cek banyak nomor sekaligus -> array hasil
const banyak = await sock.CekNomor(['6281234567890', '6289876543210'])
```

`recycled` dan `banned` dihitung dari riwayat LID yang disimpan library tiap kali nomor dicek: LID-nya berubah berarti nomornya sudah pindah tangan, dan nomor yang dulu ada sekarang hilang berarti sudah tidak terdaftar lagi. Nomor yang baru pertama kali dicek belum punya riwayat, hasilnya `history: 'unknown'` dan dua flag itu `false`.

Merk dan seri HP kontak tidak pernah dikirim protokol WhatsApp ke klien mana pun, jadi itu memang gak bisa didapat. Yang kelihatan cuma platform perangkat (`getDevice(id)` buat deteksi manual dari ID pesan), daftar perangkat tertaut, about, dan LID.

Tahun/tanggal registrasi nomor juga tidak ada di protokol WhatsApp — server tidak pernah mengirim data itu ke pengguna lain, jadi hasil CekNomor sengaja tidak menampilkannya. Bot yang menampilkan "terdaftar sejak 20xx" itu datanya tebakan pihak ketiga, bukan dari WhatsApp.

## CallPlayer & TikDl

```js
// telepon lalu putar musik (butuh: npm install baileys-voip node-datachannel)
const player = await sock.CallPlayer(jid, './backsound.mp3')
player.pause()
player.resume()
await player.stop()
const manager = await sock.getCallManager() // kontrol semua panggilan aktif
```

```js
// download TikTok tanpa watermark
const hasil = await sock.TikDl('https://www.tiktok.com/@user/video/123456')
console.log(hasil.video)   // URL video no-WM
console.log(hasil.audio)   // URL audio
console.log(hasil.author) // { nickname, username, avatar }
await sock.sendMessage(jid, { video: { url: hasil.video }, caption: hasil.caption })
```

<details>
<summary>Sumber TikDl</summary>

Dual-server: utama snaptik.fi, kalau itu down otomatis fallback ke tikwm — jadi gak gampang mati. Tanpa API key, tanpa limit harian praktis. Hasil berupa URL langsung (bukan Buffer) supaya bisa langsung dioper ke sendMessage atau di-download sendiri.

</details>

## Event Handler

```js
sock.ev.on('messages.upsert', async ({ messages, type }) => {
    const msg = messages[0]
    if (!msg.message || msg.key.fromMe) return

    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || ''

    // deteksi pesan interactive (hasil pencet tombol / list)
    const interactive = msg.message.interactiveResponseMessage?.nativeFlowResponseMessage
    if (interactive) {
        console.log('user pencet:', interactive.name)
        const params = JSON.parse(interactive.paramsJson)
        // tombol quick_reply → params.id
        // list single_select → params.sections
    }

    if (text === 'halo') {
        await sock.sendMessage(msg.key.remoteJid, { text: 'halo juga!' }, { quoted: msg })
    }
})
```

```js
sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
    // action: 'add' | 'remove' | 'promote' | 'demote'
    if (action === 'add') {
        await sock.sendMessage(id, { text: `Selamat datang @${participants[0].split('@')[0]}`,
            mentions: participants })
    }
})

sock.ev.on('call', async (calls) => {
    for (const call of calls) {
        // call.status: 'offer' | 'terminate' | dll
        if (call.status === 'offer' && REJECT_CALL) {
            await sock.rejectCall(call.id, call.from)
        }
    }
})
```

<details>
<summary>Event lain yang sering dipakai</summary>

- `connection.update` — status koneksi & QR (lihat bagian Koneksi)
- `creds.update` — simpan session (WAJIB dipasang ke `saveCreds`)
- `messages.update` / `messages.delete` — status kirim (centang), penghapusan
- `presence.update` — online/typing kontak
- `groups.update` — perubahan info grup
- `chats.update` — chat baru, archive, pin, mute

</details>

## Troubleshooting

<details>
<summary>Pairing code muncul tapi gak pernah connect</summary>

90% kasusnya karena browser identity. Jangan pakai nama custom di `browser` — pakai default, atau `Browsers.macOS('Chrome')`. Versi 2.1.0 ke atas sudah benar secara default. Kalau masih gagal dengan kode 401 setelah pairing: hapus folder session dan ulangi pairing — session setengah jadi bikin account mismatch.

</details>

<details>
<summary>Error 428 / 515 / 440 / timedOut</summary>

- **428 (connectionClosed)** — koneksi ditutup replace; reconnect biasa.
- **515 (restartRequired)** — server minta restart internal; reconnect, session aman.
- **440 (conflict)** — dua device/session sama login bersamaan. Pastikan cuma satu proses bot jalan (cek `pm2 list`).
- **timedOut** — jaringan lambat; reconnect dengan jeda lebih panjang (5-10 detik).

Semua kode ini gak perlu pairing ulang. Cuma `loggedOut` (401) yang butuh.

</details>

<details>
<summary>Sticker keluar jadi gambar biasa / gagal di HP</summary>

`sharp` belum terpasang atau `ffmpeg` tidak ada di PATH — cek `ffmpeg -version`. Di Termux: `pkg install ffmpeg`. Di VPS Ubuntu: `apt install ffmpeg`. Kalau input-nya sudah webp dan cuma butuh EXIF, itu tetap jalan tanpa keduanya.

</details>

<details>
<summary>Button terkirim tapi di Android gak muncul?</summary>

Native flow button tampil di HP (Android/iOS terbaru). WhatsApp Web versi lama kadang render jadi teks. Itu batasan WhatsApp-nya sendiri, bukan library. List juga cuma bisa dikirim dari HP-bound account — kalau target user pakai WA Desktop, list mungkin gak bisa dibuka.

</details>

<details>
<summary>Tema chat terkirim tapi tidak berubah?</summary>

Tiga kemungkinan: (1) kamu bukan admin di grup yang infonya dikunci — HP anggota mengabaikan tema dari non-admin tanpa kabar; (2) dilihat dari WhatsApp Web — Web memang tidak menampilkan tema, cek dari HP; (3) jam server lebih dari 5 menit di depan jam HP — Android mengabaikan tema "dari masa depan". Kalau mau bener-bener pasti tampil di semua platform, kombinasi tema warna + wallpaper solid paling aman; sebagian wallpaper stock/animated belum dikenal HP lama.

</details>

<details>
<summary>Kartu rich cuma kelihatan judulnya?</summary>

Dua penyebab umum: versi lama library menempelkan proof verifikasi palsu (sudah dihapus sejak 2.2.2 — proof palsu bikin kartu disembunyikan), dan kartu yang belum terunduh. Yang kedua ini normal di jaringan lambat dan sekarang dipercepat: library mengirim suntingan kedua otomatis (`bypassDownload`) plus submessage berisi versi polos teks/kode/tabelnya. Kalau masih terpangkas juga, akun penerima punya gerbang pratinjau pengirim-tak-dikenal yang tidak bisa dipengaruhi pengirim mana pun.

</details>

## Lisensi

MIT — bebas dipakai, dimodifikasi, dan didistribusikan. Selamat ngoding.

Copyright (c) 2026 ZporSkie

---

<div align="center">

Utility layer di balik library ini terpisah jadi package sendiri:
[`@zporskie/starforge`](https://www.npmjs.com/package/@zporskie/starforge) — cache, antrian, ZIP, QR, media — zero dependency.

**Z-Baileys** — dibuat dengan teliti oleh [ZporSkie](https://github.com/ZporSkie)

</div>
