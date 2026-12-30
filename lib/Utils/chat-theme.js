// @zporskie/z-baileys by ZporSkie
// Chat theme (tema & wallpaper chat): pesan protocol CHAT_THEME_SETTING.
// Aturan dari klien Android — WA Web tidak bisa mengirim maupun menampilkan.
import { promises as fs } from 'node:fs';
import { proto } from '../../WAProto/index.js';
import { HttpError } from '../Addon/index.js';
import { isJidGroup, isJidNewsletter, isJidStatusBroadcast, isLidUser, isPnUser, jidNormalizedUser } from '../WABinary/index.js';
import { toNumber } from './generics.js';
import { normalizeMessageContent } from './messages.js';
import { encryptedStream } from './messages-media.js';
const CHAT_THEME_SETTING = proto.Message.ProtocolMessage.Type.CHAT_THEME_SETTING;
// Android mengabaikan tema yang berangkat lebih dari 5 menit dari jamnya
const MAX_FUTURE_MS = 5 * 60 * 1000;
const invalidTheme = (message, data) => new HttpError(message, { statusCode: 400, data });
export const CHAT_THEME_COLORS = [
    'Default', 'WhatsApp-Green', 'Royal-Blue', 'Pearl-Indigo', 'Dark-Cerulean', 'Tyrian-Purple',
    'Dune-Mono', 'Sunset-Orange', 'Charcoal-Green', 'Merino-Teal', 'Persian-Plum', 'Brown',
    'Cream', 'Emerald', 'Lemon', 'Lime', 'Pink', 'Red', 'Sunrise-Orange', 'Warm-Yellow'
];
export const CHAT_THEME_STOCK_WALLPAPERS = [
    'copper_blue', 'neon_dusk', 'fresh_rose', 'orange', 'morning', 'peach', 'bloom',
    'dusk', 'laser', 'violet', 'leak', 'lilac', 'night', 'space', 'blue_gray', 'muk', 'late_night'
];
export const CHAT_THEME_ANIMATED_WALLPAPERS = ['gradient', 'iridescent', 'aurora', 'lavaLamp'];
/** `#RRGGBB` atau `#RRGGBBAA` menjadi angka ARGB protobuf */
const toArgb = (color, opaque) => {
    const hex = typeof color === 'string' ? /^#([\da-f]{6})([\da-f]{2})?$/i.exec(color) : null;
    if (!hex) {
        throw invalidTheme('Warna tema chat harus berbentuk #RRGGBB atau #RRGGBBAA', { color });
    }
    return parseInt((opaque ? 'ff' : (hex[2] ?? 'ff')) + hex[1], 16);
};
const toHex = (argb) => {
    const hex = (argb >>> 0).toString(16).padStart(8, '0');
    const alpha = hex.slice(0, 2);
    return `#${hex.slice(2)}${alpha === 'ff' ? '' : alpha}`;
};
const toPair = (color) => (typeof color === 'object' && color ? color : { light: color, dark: color });
const checkDim = (dim) => {
    if (dim === undefined) {
        return {};
    }
    if (typeof dim !== 'number' || !(dim >= 0 && dim <= 1)) {
        throw invalidTheme('Tingkat redup wallpaper harus di antara 0 dan 1', { dim });
    }
    return { dimLevel: dim };
};
const checkId = (id) => {
    if (typeof id !== 'string' || !id) {
        throw invalidTheme('Wallpaper stock/animated butuh id', { id });
    }
    return id;
};
const uploadWallpaper = async (image, options) => {
    const { mediaKey, encFilePath, fileEncSha256, fileSha256 } = await encryptedStream(image, 'chat-wallpaper-image', {
        logger: options.logger,
        opts: options.options
    });
    try {
        const { directPath } = await options.upload(encFilePath, {
            fileEncSha256B64: fileEncSha256.toString('base64'),
            mediaType: 'chat-wallpaper-image',
            timeoutMs: options.mediaUploadTimeoutMs
        });
        // pesannya tidak punya field URL, directPath wajib ada
        if (!directPath) {
            throw new HttpError('upload wallpaper tidak mengembalikan directPath', { statusCode: 500 });
        }
        return { directPath, mediaKey, fileEncSha256, fileSha256 };
    }
    finally {
        await fs.unlink(encFilePath).catch(() => options.logger?.warn('failed to remove tmp file'));
    }
};
const buildWallpaper = async (wallpaper, options) => {
    switch (wallpaper.type) {
        case 'default':
            return { defaultWallpaper: wallpaper.doodle === undefined ? {} : { isDoodleEnabled: wallpaper.doodle } };
        case 'solid': {
            const color = toPair(wallpaper.color);
            // ponsel hanya memakai warna doodle kalau keduanya ada
            const doodle = wallpaper.doodleColor === undefined ? undefined : toPair(wallpaper.doodleColor);
            return {
                solidColor: {
                    backgroundLightArgb: toArgb(color.light, true),
                    backgroundDarkArgb: toArgb(color.dark, true),
                    ...(wallpaper.doodle === undefined ? {} : { isDoodleEnabled: wallpaper.doodle }),
                    ...(doodle
                        ? { doodleLightArgb: toArgb(doodle.light, false), doodleDarkArgb: toArgb(doodle.dark, false) }
                        : {})
                }
            };
        }
        case 'stock':
            return { stockImage: { stockImageId: checkId(wallpaper.id), ...checkDim(wallpaper.dim) } };
        case 'animated':
            return { animatedWallpaper: { animatedWallpaperId: checkId(wallpaper.id), ...checkDim(wallpaper.dim) } };
        case 'custom': {
            // divalidasi sebelum upload supaya nilai salah tidak membuang satu upload
            const dim = checkDim(wallpaper.dim);
            return { customImage: { ...(await uploadWallpaper(wallpaper.image, options)), ...dim } };
        }
        default:
            throw invalidTheme('Tipe wallpaper tema chat tidak dikenal', { wallpaper });
    }
};
/** Android membuang tema di chat selain grup dan chat pribadi */
const isThemeableChat = (jid) => !isJidNewsletter(jid) &&
    !isJidStatusBroadcast(jid) &&
    (isJidGroup(jid) || isLidUser(jid) || isPnUser(jidNormalizedUser(jid)));
/**
 * Membangun pesan yang memasang atau menghapus tema bersama sebuah chat.
 * `theme` false = hapus tema; beri `colorScheme`, `wallpaper`, atau keduanya.
 */
export const prepareChatThemeMessage = async (theme, options) => {
    const { jid } = options;
    if (jid && !isThemeableChat(jid)) {
        throw invalidTheme('Tema chat hanya bisa dipasang di grup atau chat pribadi', { jid });
    }
    const chatThemeSetting = { settingTimestampMs: Date.now() };
    if (theme === false) {
        chatThemeSetting.clearTheme = true;
    }
    else {
        if (typeof theme !== 'object' || (!theme.colorScheme && !theme.wallpaper)) {
            throw invalidTheme('Tema chat butuh colorScheme atau wallpaper. Kirim false untuk menghapus tema.');
        }
        if (theme.colorScheme) {
            chatThemeSetting.colorSchemeId = theme.colorScheme;
        }
        if (theme.wallpaper) {
            Object.assign(chatThemeSetting, await buildWallpaper(theme.wallpaper, options));
            // upload bisa lama, dan tema terbaru yang menang
            chatThemeSetting.settingTimestampMs = Date.now();
        }
    }
    return { type: CHAT_THEME_SETTING, chatThemeSetting };
};
const readWallpaper = (setting) => {
    const { defaultWallpaper, solidColor, stockImage, customImage, animatedWallpaper } = setting;
    const doodle = (enabled) => (typeof enabled === 'boolean' ? { doodle: enabled } : {});
    const dim = (level) => (typeof level === 'number' && !Number.isNaN(level) ? { dim: Math.min(1, Math.max(0, level)) } : {});
    if (defaultWallpaper) {
        return { type: 'default', ...doodle(defaultWallpaper.isDoodleEnabled) };
    }
    if (typeof solidColor?.backgroundLightArgb === 'number' && typeof solidColor.backgroundDarkArgb === 'number') {
        const { doodleLightArgb, doodleDarkArgb } = solidColor;
        return {
            type: 'solid',
            // ponsel selalu menggambar latar solid pekat
            color: {
                light: toHex(solidColor.backgroundLightArgb | 0xff000000),
                dark: toHex(solidColor.backgroundDarkArgb | 0xff000000)
            },
            ...doodle(solidColor.isDoodleEnabled),
            ...(typeof doodleLightArgb === 'number' && typeof doodleDarkArgb === 'number'
                ? { doodleColor: { light: toHex(doodleLightArgb), dark: toHex(doodleDarkArgb) } }
                : {})
        };
    }
    if (stockImage?.stockImageId) {
        return { type: 'stock', id: stockImage.stockImageId, ...dim(stockImage.dimLevel) };
    }
    if (animatedWallpaper?.animatedWallpaperId) {
        return { type: 'animated', id: animatedWallpaper.animatedWallpaperId, ...dim(animatedWallpaper.dimLevel) };
    }
    if (customImage?.directPath && customImage.mediaKey?.length) {
        const { directPath, mediaKey, fileSha256 } = customImage;
        return { type: 'custom', media: { directPath, mediaKey, fileSha256 }, ...dim(customImage.dimLevel) };
    }
    return undefined;
};
/**
 * Membaca perubahan tema dalam sebuah pesan, dengan pemeriksaan yang sama
 * dengan Android sebelum menerapkan. Penulis boleh mengubah info grup tidak dicek
 * karena butuh metadata grup.
 *
 * @returns perubahan tema, atau undefined kalau tidak ada yang akan diterapkan ponsel
 */
export const getChatThemeChange = ({ key, message }, meId) => {
    const protocolMsg = normalizeMessageContent(message)?.protocolMessage;
    const setting = protocolMsg?.chatThemeSetting;
    if (protocolMsg?.type !== CHAT_THEME_SETTING || !setting || !key.remoteJid || !isThemeableChat(key.remoteJid)) {
        return undefined;
    }
    const timestamp = toNumber(setting.settingTimestampMs);
    if (!timestamp || timestamp > Date.now() + MAX_FUTURE_MS) {
        return undefined;
    }
    let theme = null;
    if (!setting.clearTheme) {
        const wallpaper = readWallpaper(setting);
        if (!setting.colorSchemeId && !wallpaper) {
            return undefined;
        }
        theme = {
            ...(setting.colorSchemeId ? { colorScheme: setting.colorSchemeId } : {}),
            ...(wallpaper ? { wallpaper } : {})
        };
    }
    const author = key.participant || (key.fromMe ? meId : key.remoteJid);
    const authorAlt = key.participant ? key.participantAlt : key.fromMe ? undefined : key.remoteJidAlt;
    return {
        id: jidNormalizedUser(key.remoteJid),
        theme,
        timestamp,
        ...(author ? { author: jidNormalizedUser(author) } : {}),
        ...(authorAlt ? { authorAlt: jidNormalizedUser(authorAlt) } : {})
    };
};
