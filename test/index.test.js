// @zporskie/z-baileys by ZporSkie
// Smoke test: pastikan semua export & fungsi utama tersedia.
import makeWASocket from '../lib/index.js'
import * as lib from '../lib/index.js'

let pass = 0
let fail = 0

const check = (name, condition) => {
    if (condition) {
        pass++
        console.log(`  [ok] ${name}`)
    }
    else {
        fail++
        console.log(`  [FAIL] ${name}`)
    }
}

console.log('@zporskie/z-baileys smoke test')

const required = [
    'makeWASocket', 'TikDl', 'createSticker', 'createStickerGif', 'createStickerAudio',
    'AiSections', 'aiLayout', 'generatePairCode', 'normalizePhoneNumber', 'printPairCode',
    'useMultiFileAuthState', 'useSingleFileAuthState', 'downloadContentFromMessage',
    'getContentType', 'generateWAMessageFromContent', 'prepareWAMessageMedia', 'normalizeMessageContent',
    'proto', 'DisconnectReason', 'Browsers', 'fetchLatestBaileysVersion', 'makeCacheableSignalKeyStore',
    'jidNormalizedUser', 'getImageProcessingLibrary', 'addExifToWebp', 'makeInMemoryStore',
    'getViewOnceContent', 'downloadViewOnceMedia', 'fetchBuffer', 'loadMedia', 'initAuthCreds'
]

for (const name of required) {
    check(`export ${name}`, lib[name] !== undefined)
}

const sock = makeWASocket({ connectTimeoutMs: 3000 })

const socketFunctions = [
    'Sticker', 'StickerGif', 'StickerAudio', 'sendSticker', 'sendStickerGif', 'sendStickerAudio',
    'CallPlayer', 'getCallManager', 'TikDl', 'CustomPairRequest', 'PairRequest',
    'Newsletter', 'Channel', 'Group', 'Chat', 'Button', 'List', 'Carousel', 'Rich',
    'AIRich', 'AIIcon', 'ViewOnce', 'Ephemeral', 'sendMessage', 'requestPairingCode', 'relayMessage'
]
for (const name of socketFunctions) {
    check(`sock.${name}`, typeof sock[name] === 'function' || typeof sock[name] === 'object')
}

check('AiSections.text', typeof lib.AiSections.text('halo') === 'object')
check('generatePairCode length 8', lib.generatePairCode(8).length === 8)
check('normalizePhoneNumber', lib.normalizePhoneNumber('0812-3456-789') === '8123456789')

try {
    await lib.normalizePhoneNumber('abc')
    check('normalizePhoneNumber error', false)
}
catch {
    check('normalizePhoneNumber error', true)
}

console.log(`\nHasil: ${pass} pass, ${fail} fail`)
process.exit(fail ? 1 : 0)
