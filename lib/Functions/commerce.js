// @zporskie/z-baileys by ZporSkie
// Commerce: Order (katalog), Invoice, PaymentRequest, PaymentInvite.
import { loadMedia } from './utils.js';

export function attachCommerce(sock) {
    // Order katalog bisnis. amount dalam satuan penuh (contoh 15000 -> IDR 15.000).
    sock.Order = (jid, opts = {}) => {
        if (!Buffer.isBuffer(opts.thumbnail)) {
            throw new Error('Order butuh thumbnail Buffer (gambar kecil)');
        }
        return sock.sendMessage(jid, {
            orderText: opts.message || opts.text,
            orderTitle: opts.title,
            itemCount: opts.itemCount ?? 1,
            status: opts.status,
            surface: opts.surface,
            token: opts.token,
            totalAmount1000: opts.amount != null ? Math.round(opts.amount) : undefined,
            totalCurrencyCode: opts.currency || 'IDR',
            thumbnail: opts.thumbnail,
            sellerJid: opts.sellerJid,
            ...opts.extra
        });
    };

    // Invoice dengan lampiran gambar/PDF (image|document source).
    sock.Invoice = async (jid, source, note, opts = {}) => {
        const loaded = await loadMedia(source);
        const mime = loaded.mime || 'application/octet-stream';
        const isImage = mime.startsWith('image/');
        const isPdf = mime === 'application/pdf' || opts.pdf;
        if (!isImage && !isPdf) {
            throw new Error('Invoice butuh lampiran gambar atau PDF');
        }
        return sock.sendMessage(jid, {
            [isImage ? 'image' : 'document']: loaded.buffer,
            mimetype: mime,
            fileName: opts.fileName,
            caption: opts.caption,
            invoiceNote: note || 'Invoice'
        });
    };

    // Minta pembayaran ke lawan chat. amount satuan penuh (contoh 25000 -> IDR 25.000).
    sock.PaymentRequest = (jid, opts = {}) => sock.sendMessage(jid, {
        text: opts.note || opts.text,
        requestPaymentFrom: opts.from || jid,
        amount: opts.amount != null ? {
            currencyCode: opts.currency || 'IDR',
            offset: 1000,
            value: Math.round(opts.amount)
        } : undefined,
        amount1000: opts.amount != null ? Math.round(opts.amount) : undefined,
        currencyCodeIso4217: opts.currency || 'IDR',
        expiryTimestamp: opts.expiryTimestamp ?? (Date.now() + 86400000)
    });

    // Undang lawan chat pakai Payments WhatsApp (serviceType: 1 xendit, 2 upi, 3 novi).
    sock.PaymentInvite = (jid, serviceType = 1) => sock.sendMessage(jid, {
        paymentInviteServiceType: serviceType
    });
}
