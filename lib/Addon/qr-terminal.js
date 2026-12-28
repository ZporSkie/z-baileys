// @zporskie/z-baileys by ZporSkie
// Render QR pairing ke terminal (ASCII half-block) dan data URL.

import { QRCode, QRErrorCorrectLevel } from './qr-encoder.js';

export const renderQRTerminal = (text, { small = true, ecc = 'M' } = {}) => {
    const level = QRErrorCorrectLevel[ecc] ?? QRErrorCorrectLevel.M;
    const qr = new QRCode(-1, level);
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const rows = [];
    for (let r = 0; r < count; r++) {
        rows.push(qr.modules[r].slice());
    }
    if (small) {
        if (count % 2 === 1) {
            rows.push(new Array(count).fill(false));
        }
        const WHITE_ALL = '█';
        const WHITE_BLACK = '▀';
        const BLACK_WHITE = '▄';
        const BLACK_ALL = ' ';
        let output = BLACK_WHITE.repeat(count + 3) + '\n';
        for (let r = 0; r < rows.length; r += 2) {
            output += WHITE_ALL;
            for (let c = 0; c < count; c++) {
                const top = rows[r][c];
                const bottom = rows[r + 1][c];
                if (!top && !bottom) {
                    output += WHITE_ALL;
                }
                else if (!top && bottom) {
                    output += WHITE_BLACK;
                }
                else if (top && !bottom) {
                    output += BLACK_WHITE;
                }
                else {
                    output += BLACK_ALL;
                }
            }
            output += WHITE_ALL + '\n';
        }
        if (count % 2 === 0) {
            output += WHITE_BLACK.repeat(count + 3) + '\n';
        }
        return output;
    }
    const border = '██'.repeat(count + 2);
    let output = border + '\n';
    for (const row of rows) {
        output += '██';
        for (const cell of row) {
            output += cell ? '  ' : '██';
        }
        output += '██\n';
    }
    output += border;
    return output;
};

export const encodeQR = async (text, options = {}) => {
    const ascii = renderQRTerminal(text, options);
    return { ascii, terminal: ascii };
};
