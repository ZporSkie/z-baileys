# Changelog — @zporskie/z-baileys

Semua perubahan penting dari library ini didokumentasikan di sini.

## [2.2.8] — 2027-01-02

Rilis sticker pack + perbaikan nomor tujuan panggilan.

### Ditambahkan

- `sock.StickerPackMessage(jid, { stickers, cover, name, publisher, description })` — mengirim pack stiker pihak ketiga sebagai `stickerPackMessage` yang bisa langsung dibuka penerima. Tiap stiker diterima sebagai path/URL/Buffer/stream, otomatis dikonversi ke WebP 512x512, lalu diunggah sebagai satu file ZIP beserta tray icon. Maksimal 60 stiker per pack, 1 MB per stiker. Alias `sock.sendStickerPack`.

### Diperbaiki

- `sock.CallPlayer` tidak lagi menggandakan akhiran JID (`...@s.whatsapp.net@s.whatsapp.net`) ketika tujuan diberikan sebagai JID penuh atau JID perangkat. Resolusi tujuan kini memakai `resolveDestination` yang sama dengan `sock.VideoNote`.

## [2.2.6] — 2026-12-30

Fokus rilis ini: **Type Protocol lengkap** — 13 native flow WhatsApp, kartu A2UI, dan rich message payloadhtml.

### Ditambahkan

- **13 tipe native flow** dengan fungsi pembantu per tipe: order detail (`review_and_pay`), review order, message with link (`open_webview`), cta_app & upstream cta_app, payment request, menu options, a2ui reply action, cta reminder, cta cancel reminder, psi opt outs, offsite card pay, ctwa lightweight conversation feedback, dan location request — dua jalur: pesan native `requestLocationMessage` (`sock.LocationRequest`) atau tombol `send_location` (`sock.LocationRequestFlow`).
- `sock.NativeFlow` — kartu native flow penuh: banner penawaran terbatas waktu, bottom sheet, **tap target** (baru), header media, dan widget A2UI pada kartu yang sama.
- `sock.MenuOptions` — menu pop-up native dengan ikon per opsi; `DOCUMENT` dan `DEFAULT` terverifikasi muncul di WhatsApp.
- `sock.FlowReply` — mengirim `interactiveResponseMessage` untuk menyimulasikan balasan tombol.
- **Kartu A2UI** — `sock.A2UI` dengan komponen `a2uiText`/`a2uiImage`/`a2uiColumn`/`a2uiRow`/`a2uiCard` dan `buildBloksWidget`; menempel pada field `bloksWidget` interactiveMessage, sejajar dengan tombol native flow.
- **Rich message payloadhtml** — `sock.RichHtml` mengirim halaman HTML di dalam bubble kartu rich (primitive `GenAIaeacdsnwHtmlPrimitive`), dilengkapi `AiSections.html`, validator `checkHtmlApp`, serta helper `autoHeight`, `lockHeight`, dan `scrollControls`. Halaman berjalan di WebView origin kosong: aset wajib data URI, budget ±960 KB, tanpa storage/fetch.
- Konstanta & utilitas publik: `NATIVE_FLOW_NAMES`, `NATIVE_FLOW_BUTTON_TO_FLOW`, `WEB_SUPPORTED_FLOWS`, `NATIVE_FLOW_ICONS`, `checkNativeFlowButtons`, `RawFlowButton`, dan 13 pembuat tombol per tipe.

### Perubahan

- Biz stanza memetakan keluarga order/payment (`review_and_pay`, `review_order`, `payment_info`, `payment_status`, `payment_method`) ke `native_flow_name` yang sesuai, plus nama flow baru (menu options, a2ui reply action, cta_app, reminder, psi opt outs, offsite card pay, ctwa feedback, dan lainnya).
- Test suite 200 → **288**, bundle CJS kini 389 ekspor.

## [2.2.7] — 2026-12-30

Rilis perapihan dokumentasi ikon tombol dan pembersihan contoh kode.

### Diperbaiki

- Deskripsi ikon `DEFAULT` dikoreksi: tampilannya **ikon catatan kertas**, bukan ikon jempol.
- Daftar ikon tombol ditata ulang berdasarkan hasil riset: `DOCUMENT` dan `DEFAULT` terverifikasi, `REVIEW` dan `PROMOTION` teruji komunitas (didokumentasikan beberapa library yang mengujinya di perangkat seluler). Nilai `LIKE` bukan nilai yang dikenal klien. Ikon tombol hanya digambar aplikasi seluler — WhatsApp Web tidak menampilkannya.
- `NATIVE_FLOW_ICONS` kini memuat empat nilai yang diketahui digambar; nilai ikon lain tetap diteruskan apa adanya ke `buttonParamsJson`.
- Contoh kode `sock.NativeFlow` di README memakai nama contoh yang netral.

## [2.2.5] — 2026-12-30

Patch kecil buat pemotongan video note di 2.2.4.

- Potongan video note sekarang **tepat di batas maksimal**: stream copy dulu
  (cepat), lalu kalau hasilnya masih lewat batas karena keyframe snap
  (misal 70 detik jadi 61 padahal batasnya 60), video di-potong ulang
  dengan re-encode singkat supaya tepat ≤ 60 detik.
- 2.2.4 di registry tetap aman dipakai — versi itu cuma bisa mentok
  beberapa ratus milidetik di atas batas karena keyframe.

## [2.2.4] — 2026-12-30

Fokus rilis ini: **kartu rich code muat kode ribuan baris**, CekNomor jadi
super lengkap buat akun bisnis, dan VideoNote support link TikTok.

### Ditambahkan

- **Kartu rich code tanpa kepotong** — kode di atas 6000 karakter sekarang
  dikirim sebagai satu blok utuh (pola yang sama dipakai payload asli buat
  kode polos) alih-alih dipecah per token. Ukuran payload turun drastis
  (kode 12K yang tadinya jadi pesan ~294KB sekarang cukup ~67KB), jadi kode
  ribuan baris tetap muat dan tombol salin menyalin seluruhnya. Kode pendek
  tetap dapat highlight penuh; token bersebelahan sejenis digabung biar
  payload makin ramping. Batas highlight bisa dibaca di konstanta baru
  `CODE_TOKEN_LIMIT`.
- **CekNomor super lengkap** — hasil sekarang menyertakan `about` +
  `aboutSetAt`, daftar `devices` (utama/companion/hosted), `business`
  (deskripsi, email, alamat, kategori, semua website, jam operasional —
  `null` kalau bukan akun bisnis), dan `profilePhoto` (URL foto profil,
  `null` kalau di privat).
- **getBusinessProfile multi-website & multi-kategori** — `websites` dan
  `categories` sekarang array lengkap (dulu cuma website pertama).
- **VideoNote dari TikTok + auto-crop** — `sock.VideoNote(linkTikTok, tujuan)`
  otomatis unduh video lewat `TikDl`. Video note resmi maksimal 60 detik;
  lebih dari itu dipotong otomatis dari awal (stream copy, butuh ffmpeg di
  PATH). Nonaktifkan dengan `maxSeconds: 0`, atau atur sendiri lewat
  `maxSeconds`.

### Catatan

- WhatsApp tidak mengekspos tanggal/tahun registrasi sebuah nomor ke
  pengguna lain — data itu memang tidak ada di protokol, jadi CekNomor
  tidak menampilkannya (semua data yang ditampilkan valid dari server).

## [2.2.3] — 2026-12-30

Rilis perapihan — tidak ada perubahan API.

- README seksi CekDevice & CekNomor: penjelasan panjang soal cara kerja
  deteksi daur ulang/banned diganti dua paragraf singkat langsung di bawah
  contoh kode.
- Komentar kode dirapikan jadi satu baris per judul fungsi; penjelasan
  panjang tinggal di README (device, chat-theme, group, rvo, rich,
  rich-message-utils, messages-media).

## [2.2.2] — 2026-12-30

Fokus rilis ini: **tipe pesan & fungsi protocol baru** (tema chat, status grup,
video note, cek device/nomor) plus perbaikan akar kartu rich yang tidak tampil.

### Ditambahkan

- **Set Tema Chat/Grup (fitur baru WhatsApp)** — kirim
  `{ chatTheme: { colorScheme, wallpaper } }` lewat `sendMessage`, atau
  `sock.Group.theme(jid, theme)` / `sock.Group.removeTheme(jid)`. Mendukung
  20 skema warna, wallpaper solid (dengan doodle), stock, animated
  (gradient/iridescent/aurora/lavaLamp), dan wallpaper custom (gambar sendiri,
  diunggah otomatis ke endpoint `chat-wallpaper-image`). Di sisi penerima ada
  event baru `chat-theme.update` dan helper `getChatThemeChange(message)`.
- **VideoNote (pesan video instan bulat)** — `sock.VideoNote(pathAtauUrl,
  tujuan)` mengirim video note `ptvMessage` ke chat pribadi, grup, maupun
  newsletter. Tujuan bisa nomor, JID, atau link undangan grup. Durasi &
  ukuran video dibaca langsung dari box MP4 (`getVideoMetadata`, tanpa
  ffmpeg) supaya bubble di ponsel langsung benar sebelum videonya terunduh.
- **CekDevice** — `sock.CekDevice(nomor)` query direktori USync real-time:
  jumlah perangkat tertaut, perangkat utama vs companion, status hosted,
  LID, about, dan platform (Android/iOS/Web/Desktop lewat ID pesan).
- **CekNomor** — `sock.CekNomor(nomor)` hasil True/False untuk `exists`
  (aktif di WhatsApp), `registered`, `recycled` (nomor daur ulang —
  terdeteksi dari LID yang berubah dari pemetaan lama), dan `banned`
  (dulu aktif tapi sekarang hilang). Pemetaan LID hasil cek disimpan
  otomatis untuk pembanding berikutnya.
- **SW GC (status grup)** — `sock.GroupStatus(jid, content)` dan opsi
  `groupStatus: true` kini mendukung `statusAudience` (audiens status,
  mis. `{ listName, listEmoji }`).
- **CopyCode** — `sock.CopyCode(jid, teks, kode)` mengirim tombol native
  `cta_copy` sekali panggil.
- **Submessage di rich message** — teks (tipe 2), kode dengan tombol salin
  (tipe 5), dan tabel (tipe 4) otomatis berpasangan dengan section unified-nya,
  jadi konten tetap terbaca tanpa mengunduh kartunya.
- AIRich dan Rich kini mengirim stanza kedua (suntingan `protocolMessage`
  tipe 14) via `relayRichEdit` — opsi `bypassDownload` (default aktif) —
  yang membuat kartu rich langsung tampil penuh tanpa unduhan.

### Diperbaiki

- **Akar kartu rich "tidak tampil / cuma judul"** — wrapper rich message
  sebelumnya menempelkan `verificationMetadata` berisi proof acak. Proof
  palsu membuat status verifikasi pesan jadi `FAILED` di ponsel penerima,
  dan klien memilih cabang masking (kartu disembunyikan). Sekarang proof
  tidak dikirim sama sekali (status `UNKNOWN`, kartu digambar penuh);
  `verification: 'placeholder'` tersedia untuk pengujian masking.
- **Encoding `unifiedResponse` pada jalur `Rich`** — data kini base64 dari
  JSON ter-escape (bukan JSON mentah), konsisten dengan format yang dibaca
  klien resmi.
- **Field unified yang salah** — `AiSections.text`/`citation` memakai field
  `text` (sebelumnya `messageText`) dan `AiSections.code` memakai
  `code_blocks` hasil tokenizer (sebelumnya field `code` polos) sesuai
  `GenAIMarkdownTextUXPrimitive`/`GenAICodeUXPrimitive` yang dibaca klien.
- **Metadata video** — durasi/lebar/tinggi video otomatis terisi untuk semua
  pesan video (bukan hanya video note) saat tidak diberikan pengirim.
- **Versi WA Web** dinaikkan ke `2.3000.1060740457` (versi terbaru klien
  WhatsApp Web) supaya pesan-pesan tipe baru dikenali server.

### Internal

- Media type `chat-wallpaper-image` ditambahkan ke peta path & HKDF.
- `chat_theme` masuk ke `getMediaType` — stanza tema dikirim sebagai
  `type="media" mediatype="chat_theme"` sesuai syarat klien Android.
- Suite test bertambah dari 151 → **190** (semua lulus): tema chat
  (set/hapus/wallpaper/event), statusAudience, ptv, getVideoMetadata,
  getDevice, CopyCode, decode base64 unified, dan regresi proof rich.

## [2.2.1] — 2026-12-29

Fokus rilis ini: **perbaikan akar error `failed to decrypt message`** yang
muncul di console bot setelah restart / reconnect (skmsg grup & pkmsg LID).

### Diperbaiki

- **Dekripsi gagal setelah restart (akar masalah)** — lapisan cache signal
  store mengecek cache-miss dengan `typeof item !== 'undefined'`, padahal
  `createCache` lama mengembalikan `null` saat miss. Akibatnya semua lookup
  dianggap "cache hit bernilai null" dan file `session-*`, `sender-key-*`,
  `pre-key-*` di folder auth **tidak pernah dibaca dari disk** — semua sesi,
  sender key, dan pre-key seolah hilang, sehingga setiap pesan terenkripsi
  gagal didekripsi (messageType `skmsg`/`pkmsg`/`msg`). Sekarang `null` dan
  `undefined` keduanya dianggap miss dan store dibaca dengan benar.
- **`TypeError: mutex.isLocked is not a function`** — `createMutex` di
  `@zporskie/starforge` tidak punya `isLocked()` yang dibutuhkan lapisan
  transaksi auth store, sehingga error terjadi di `finally` **setiap**
  transaksi signal — termasuk pesan yang sebenarnya **berhasil** didekripsi
  pun terbuang sebagai CIPHERTEXT stub, dan retry receipt gagal terkirim
  (`Failed to send retry`). `createMutex` sekarang punya `isLocked()`.
- **Log error dekripsi "kosong" (`err: {}`)** — pesan error asli tidak pernah
  kelihatan karena logger menelan instance Error. Sekarang `err` berisi
  message + `stack` lengkap, jadi kegagalan dekripsi bisa didiagnosis.
- **Warning `Skipping deletion of non-existent pre-key ... : undefined`** —
  `removePreKey` kini mengabaikan id `undefined`/`null` (pesan pre-key
  modern sering tidak membawa one-time pre-key id).
- Dependensi naik ke `@zporskie/starforge@^1.1.1` (kontrak `get` miss =
  `undefined` + `isLocked`).

### Testing

- Suite test bertambah dari 145 → **151** (semua lulus), termasuk regresi
  kontrak cache signal store: session/sender-key/pre-key harus tetap terbaca
  dari disk setelah "restart" proses.

## [2.2.0] — 2026-12-29

Fokus rilis ini: perbaikan stabilitas di akar (reconnect & cache), plus
perluasan API pengirim pesan biar makin gampang dipakai bot sehari-hari.

### Diperbaiki

- **TypeError saat socket ditutup** — `messageRetryManager.flushAll()` tidak
  pernah ada di kelas `MessageRetryManager`; sekarang socket end handler
  memanggil `clear()` yang benar (plus alias `flushAll()` untuk kompatibilitas).
  Bug ini juga bikin `mediaConn` lama tidak ter-reset, sehingga upload media
  bisa pakai koneksi basi setelah reconnect.
- **Retry receipt rusak** — `MessageRetryManager` memanggil `cache.del()` yang
  tidak ada di `@zporskie/starforge` 1.0.0; sekarang `createCache` punya `del`,
  alias `close`, batas `max` (LRU), dan hook `dispose`. Dependensi naik ke
  `@zporskie/starforge@^1.1.0`.
- **Error socket end handler "kosong"** — logger lama men-serialisasi instance
  Error jadi `{}`, pesan error aslinya hilang. Sekarang stack/message ikut
  tercetak sehingga masalah bisa didiagnosis.

### Ditambahkan

- `lib/Functions/media.js` — media sender cepat yang terima path/URL/Buffer:
  `sendImage`, `sendVideo`, `sendAudio`, `sendVoice`, `sendDocument`,
  `sendGif`, `sendFile` (deteksi jenis otomatis), `sendLink` (preview),
  `sendMention`.
- `lib/Functions/commerce.js` — `Order`, `Invoice`, `PaymentRequest`,
  `PaymentInvite` untuk fitur bisnis WhatsApp.
- `lib/Functions/interactive.js` — `Card` (interactive card fleksibel),
  `FlowButton` (tombol native mentah), `Flow` (WhatsApp Flows dalam chat).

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
