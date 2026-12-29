# Changelog — @zporskie/z-baileys

Semua perubahan penting dari library ini didokumentasikan di sini.

## [2.1.0] — 2026-12-29

Fokus rilis ini: koneksi lebih stabil, tipe pesan jauh lebih lengkap,
dan lapisan utilitas dipisah jadi package sendiri.

### Diperbaiki

- **Koneksi gagal setelah pairing** — identitas browser default sebelumnya
  memakai nama sendiri sehingga server WhatsApp menolak registrasi device.
  Default sekarang identitas Chrome yang sah (`Browsers.macOS('Chrome')`).
  Konstanta `ZPORSKIE_BROWSER` dihapus dari API.
- `sock.Rich` dengan header/teks saja (tanpa code/table) sebelumnya jatuh
  ke jalur media dan gagal — sekarang selalu dibangun sebagai rich response.
- `richResponse` bentuk array: `code` sekarang nerima string mentah,
  tokenizer jalan otomatis (sebelumnya harus array blok yang sudah dipecah).

### Ditambahkan

- `lib/Functions/protocol.js` — fungsi pesan satu panggilan:
  `Poll`, `Quiz`, `Location`, `LiveLocation`, `Contact`, `Contacts`,
  `React`, `Edit`, `Forward`, `Album`, `Event`, `Pin`, `Unpin`, `Keep`,
  `Unkeep`, `Status`, `Product`.
- `AiSections.gridImages` (grid gambar fleksibel), `AiSections.table`
  (tabel berjudul), `AiSections.citation` (sitasi bernomor seperti AI).
- `sock.Button` sekarang meneruskan `offerText`, `optionText`, `thumbnail`,
  `audioFooter`, `bizJid`, `shopSurface` untuk komponen interactive lengkap.
- `liveLocation` sebagai konten `sendMessage` — sebelumnya cuma lokasi statis.

### Diubah

- Lapisan utilitas pindah ke package terpisah:
  [`@zporskie/starforge`](https://www.npmjs.com/package/@zporskie/starforge)
  (cache, mutex, queue, ZIP, deteksi media, waveform, QR, link preview).
  `lib/Addon` kini re-export dari situ — API internal tidak berubah.
- README ditulis ulang total: bahasa Indonesia, rich message dipisah
  jelas dari interactive button, deskripsi tiap contoh lipat (`details`).

## [2.0.1] — 2026-12-28

Pembersihan dependensi: seluruh utilitas pihak ketiga diganti modul
milik sendiri. API publik tidak berubah.

### Ditambahkan

- Modul utilitas native: cache TTL, mutex, queue, penulis ZIP
  (deflate + CRC32), deteksi tipe media, waveform audio 64 bucket,
  encoder QR (byte mode, versi otomatis, ECC L/M/Q/H) + renderer ASCII.

### Diubah

- Dependency runtime tinggal `ws` + `whatsapp-rust-bridge`.
- Rebrand menyeluruh: header, komentar, LICENSE, NOTICE, README, dan
  WAProto hanya menyebut ZporSkie.
- Bundle CJS dibangun ulang tanpa referensi dependensi lama.

## [2.0.0] — 2026-12-28

Rebuild besar: engine pindah ke basis yang jauh lebih lengkap
(WAProto + lib penuh), semua fitur ZporSkie tetap dan makin kuat.

### Ditambahkan

- Engine baru: WAProto lengkap, 117 modul socket/utils/types, newsletter,
  communities, business, labels, album, sticker pack, native flow buttons,
  carousel, rich response (code block + table + latex), status mention.
- `sock.Sticker(media, opts)` — gambar ke webp sticker + EXIF
  (packname/author default ZporSkie), `StickerGif`, `StickerAudio`
  (sticker + suara), shortcut `sendSticker/Gif/Audio`.
- `sock.CallPlayer` — telepon + putar musik dengan kontrol
  play/pause/resume/stop.
- `sock.TikDl` — unduh TikTok tanpa watermark (dual server + fallback).
- `sock.CustomPairRequest` — pairing dengan kode pilihan sendiri
  (8 karakter), `sock.PairRequest` — pairing kode standar.
- Newsletter/Channel, Group, Chat, Rich/AIRich/AIIcon, ViewOnce, Ephemeral.
- Build ganda ESM + CJS (bundle esbuild), engine Node >= 20.
