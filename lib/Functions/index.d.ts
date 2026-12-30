// @zporskie/z-baileys by ZporSkie
import type { makeCommunitiesSocket } from '../Socket/index.js';
import type { ZporSkieFunctions } from './types.js';
export * from './types.js';
export { createSticker, createStickerGif, createStickerAudio } from './sticker.js';
export { callWithMusic, getCallManager } from './call-player.js';
export { TikDl } from './tikdl.js';
export { generatePairCode, formatPairCode, normalizePhoneNumber, printPairCode } from './pairing.js';
export { getViewOnceContent, downloadViewOnceMedia } from './rvo.js';
export { aiLayout, AiSections } from './rich.js';
export { getChatThemeChange, prepareChatThemeMessage, CHAT_THEME_COLORS, CHAT_THEME_STOCK_WALLPAPERS, CHAT_THEME_ANIMATED_WALLPAPERS } from '../Utils/chat-theme.js';
export { addExifToWebp } from './exif.js';
export { fetchBuffer, loadMedia, resolveDestination } from './utils.js';
export declare const makeZporSkieSocket: (config?: {
    showBanner?: boolean;
    [key: string]: unknown;
}) => ReturnType<typeof makeCommunitiesSocket> & ZporSkieFunctions;
export declare const attachZporSkieFunctions: (sock: unknown) => ReturnType<typeof makeCommunitiesSocket> & ZporSkieFunctions;
