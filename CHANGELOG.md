# Changelog — @zporskie/z-baileys

Semua perubahan penting dari library ini didokumentasikan di sini.

## [2.0.1] — 2026-12-28

Pembersihan dependensi: lepas total `@itsliaaa/starforge`, ganti dengan
modul utilitas native milik library sendiri. API publik tidak berubah.

### Ditambahkan

- `lib/Addon/async-utils.js` — `createCache` (TTL, detik), `createMutex`,
  `createQueue` implementasi sendiri.
- `lib/Addon/zip.js` — `createZip` penulis ZIP native (deflate + CRC32)
  untuk upload sticker pack.
- `lib/Addon/media-utils.js` — `detectFileType`, `detectMediaInfo`,
  `getFile`, `getAudioWaveform` (durasi OGG via granule + waveform 64
  bucket) tanpa dependensi eksternal.
- `lib/Addon/qr-encoder.js` + `qr-terminal.js` — encoder QR native
  (byte mode, versi otomatis, ECC L/M/Q/H) + renderer ASCII terminal.

### Diubah

- `package.json` — dependency `@itsliaaa/starforge` dihapus; runtime
  kini hanya butuh `ws` + `whatsapp-rust-bridge`.
- Rebrand menyeluruh: header, komentar, LICENSE, NOTICE, README, dan
  WAProto bersih dari nama pihak luar — hanya ZporSkie.
- Bundle CJS dibangun ulang tanpa referensi dependensi lama.

## [2.0.0] — 2026-12-28

Rebuild besar: base pindah ke engine Baileys yang jauh lebih lengkap
(WAProto + lib penuh), semua fitur ZporSkie tetap dan makin kuat.

### Ditambahkan

- Engine baru: WAProto lengkap, 117 modul socket/utils/types, newsletter,
  communities, business, labels, album, sticker pack, native flow buttons,
  carousel, rich response (code block + table + latex), status mention.
- `sock.Sticker(media, opts)` — gambar → webp sticker + EXIF
  (packname/author default "ZporSkie").
- `sock.StickerGif(media, opts)` — video/GIF → sticker animasi webp.
- `sock.StickerAudio(media, audio, opts)` — sticker animasi + audio opus.
- `sock.sendSticker` / `sock.sendStickerGif` / `sock.sendStickerAudio`.
- `sock.CallPlayer(jid, audio)` — telepon + muter musik, kontrol
  play/pause/resume/stop (butuh `baileys-voip` + `node-datachannel`).
- `sock.TikDl(url)` — download TikTok tanpa watermark via snaptik.fi,
  fallback tikwm. Return `{ video, audio, cover, author, caption }`.
- `sock.CustomPairRequest("628xxx")` — pairing code custom 8 karakter
  huruf besar + angka (kode acak kalau tidak diisi).
- `sock.PairRequest("628xxx")` — pairing code standar dengan print rapi.
- `sock.Newsletter` / `sock.Channel` — create, follow, unfollow, send,
  metadata, react, mute, update name/description/picture, subscribers.
- `sock.Group` — create, add/kick/promote/demote, invite, join, update,
  leave, participants, admins, status grup.
- `sock.Chat` — send, read, typing, recording, presence, block, delete.
- `sock.Button` / `sock.List` / `sock.Carousel` / `sock.Rich` —
  rich message: tombol interaktif, list, carousel, code block & tabel.
- `sock.AIRich` / `sock.AIIcon` / `AiSections` — pesan rich GenAI
  (text, code, divider, image, action list, thinking icon).
- `sock.ViewOnce` — info, download, send, resend (buka RVO).
- `sock.Ephemeral` — kirim pesan sekali lihat / hilang.
- Banner `Powered by ZporSkie | @zporskie/z-baileys` saat connect.
- Browser identity default `ZporSkie-Baileys`.
- Dukungan CJS + ESM (`require` dan `import` dua-duanya jalan).
- `fetchLatestBaileysVersion` diarahkan ke repo ZporSkie/z-baileys.

### Perubahan

- Nama paket: `@zporskie/z-baileys` versi 2.0.0.
- `ws` jadi dependency wajib (Node 20 konek langsung, tanpa error).
- Komentar berlebihan di source dibersihkan.
- Node.js >= 20 tetap jadi syarat wajib (`engines`).

### Keamanan

- Tidak ada telemetri, tidak ada request kecuali server WhatsApp resmi
  (dan snaptik/tikwm HANYA saat `sock.TikDl()` dipanggil).
- Session disimpan lokal di `auth_info/` — tidak dikirim ke mana pun.
