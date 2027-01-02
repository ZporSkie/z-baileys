// @zporskie/z-baileys by ZporSkie
// Sticker Pack: kirim pack stiker pihak ketiga yang bisa dibuka langsung di chat.
// Pesan diunggah sebagai satu file ZIP (tiap stiker WebP + tray icon) lalu
// dikirim sebagai stickerPackMessage origin USER_CREATED.
const MAX_STICKERS = 60;

function normalizeStickerInput(stickers) {
    if (!Array.isArray(stickers) || stickers.length === 0) {
        throw new Error('Sticker pack harus berisi minimal satu stiker');
    }
    if (stickers.length > MAX_STICKERS) {
        throw new Error(`Sticker pack maksimal ${MAX_STICKERS} stiker`);
    }
    return stickers;
}

export function attachStickerPack(sock) {
    sock.StickerPackMessage = async (jid, options = {}) => {
        const stickers = normalizeStickerInput(options.stickers);
        if (!options.cover) {
            throw new Error('Sticker pack butuh cover (tray icon)');
        }
        return sock.sendMessage(jid, {
            stickers: stickers.map(sticker => ({
                data: sticker.data ?? sticker,
                isLottie: sticker.isLottie ?? false,
                ...(sticker.emojis ? { emojis: sticker.emojis } : {}),
                ...(sticker.accessibilityLabel ? { accessibilityLabel: sticker.accessibilityLabel } : {})
            })),
            cover: options.cover,
            name: options.name,
            publisher: options.publisher,
            description: options.description
        }, {
            ...(options.quoted ? { quoted: options.quoted } : {}),
            ...(options.extra || {})
        });
    };
    sock.sendStickerPack = (jid, options = {}) => sock.StickerPackMessage(jid, options);
}
