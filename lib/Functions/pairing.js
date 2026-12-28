// @zporskie/z-baileys by ZporSkie
// Custom Pairing: sock.CustomPairRequest("628xxx") -> kode acak huruf+angka
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generatePairCode(length = 8) {
    let code = '';
    for (let i = 0; i < length; i++) {
        code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return code;
}

export function formatPairCode(code) {
    return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

export function normalizePhoneNumber(input) {
    const digits = String(input).replace(/[^0-9]/g, '').replace(/^0+/, '');
    if (!digits || digits.length < 7) {
        throw new Error(`Nomor tidak valid: "${input}". Contoh benar: 6281234567890`);
    }
    return digits;
}

export function printPairCode(code, label = 'PAIRING CODE') {
    const line = '═'.repeat(38);
    console.log(`\n┌${line}┐`);
    console.log(`│  ${label}: ${formatPairCode(code)}  │`);
    console.log(`└${line}┘`);
    console.log('Buka WhatsApp > Setelan > Perangkat Tertaut > Tautkan Perangkat');
    console.log('Masukkan kode di atas di HP kamu.\n');
}

export function attachPairing(sock) {
    sock.CustomPairRequest = async (phoneNumber, options = {}) => {
        const number = normalizePhoneNumber(phoneNumber);
        const code = (options.code || generatePairCode(8)).toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (code.length !== 8) {
            throw new Error('Panjang kode pairing harus tepat 8 karakter A-Z/0-9 (misal ZPOR2026)');
        }
        const result = await sock.requestPairingCode(number, code);
        if (options.log !== false) {
            printPairCode(result, `CUSTOM PAIRING (${number})`);
        }
        return result;
    };
    sock.PairRequest = async (phoneNumber, options = {}) => {
        const number = normalizePhoneNumber(phoneNumber);
        const result = await sock.requestPairingCode(number, options.code);
        if (options.log !== false) {
            printPairCode(result, `PAIRING (${number})`);
        }
        return result;
    };
}
