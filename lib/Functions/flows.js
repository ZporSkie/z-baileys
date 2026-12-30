// @zporskie/z-baileys by ZporSkie
// Type Protocol native flow: 13 tipe flow WhatsApp (order detail, message with
// link, cta_app, payment request, menu options, a2ui_reply_action, cta_reminder,
// psi_opt_outs, offsite_card_pay, location request, ctwa lightweight feedback,
// review order, cta cancel reminder) + kartu A2UI + ikon + validasi tombol.
import { randomUUID } from 'node:crypto';
import { generateWAMessageFromContent } from '../Utils/index.js';

// nama flow yang dikenal WhatsApp Web (atribut native_flow / biz native_flow_name)
export const NATIVE_FLOW_NAMES = Object.freeze([
    'booking_confirmation',
    'order_details',
    'order_status',
    'payment_status',
    'payment_method',
    'payment_reminder',
    'message_with_link',
    'message_with_link_status',
    'quick_reply',
    'cta_call',
    'cta_url',
    'cta_catalog',
    'catalog_message',
    'payment_info',
    'cta_copy',
    'mixed',
    'galaxy_message',
    'cta_app',
    'upstream_cta_app',
    'call_permission_request',
    'payment_request',
    'api_signup',
    'inapp_signup',
    'form_message',
    'menu_options',
    'a2ui_reply_action',
    'address_message',
    'mpm',
    'send_location',
    'location_request_message',
    'cta_reminder',
    'cta_cancel_reminder',
    'psi_opt_outs',
    'offsite_card_pay',
    'ctwa_lightweight_conversation_feedback',
    'wa_payment_transaction_details',
    'automated_greeting_message_view_catalog'
]);

// nama tombol -> nama flow pada biz stanza
export const NATIVE_FLOW_BUTTON_TO_FLOW = Object.freeze({
    review_and_pay: 'order_details',
    review_order: 'order_status',
    order_status: 'order_status',
    payment_info: 'payment_info',
    payment_status: 'payment_status',
    payment_method: 'payment_method',
    open_webview: 'message_with_link',
    message_with_link_status: 'message_with_link_status',
    cta_url: 'cta_url',
    cta_call: 'cta_call',
    quick_reply: 'quick_reply',
    catalog_message: 'catalog_message',
    cta_catalog: 'cta_catalog',
    cta_copy: 'cta_copy',
    galaxy_message: 'galaxy_message',
    payment_reminder: 'payment_reminder',
    booking_confirmation: 'booking_confirmation',
    call_permission_request: 'call_permission_request',
    payment_request: 'payment_request',
    api_signup: 'api_signup',
    inapp_signup: 'inapp_signup',
    cta_app: 'cta_app',
    upstream_cta_app: 'upstream_cta_app',
    form_message: 'form_message',
    address_message: 'address_message',
    mpm: 'mpm',
    send_location: 'send_location',
    menu_options: 'menu_options',
    a2ui_reply_action: 'a2ui_reply_action',
    cta_reminder: 'cta_reminder',
    cta_cancel_reminder: 'cta_cancel_reminder',
    psi_opt_outs: 'psi_opt_outs',
    offsite_card_pay: 'offsite_card_pay',
    ctwa_lightweight_conversation_feedback: 'ctwa_lightweight_conversation_feedback',
    location_request_message: 'location_request_message'
});

// flow yang digambar WhatsApp Web/iOS (sisanya umumnya hanya Android)
export const WEB_SUPPORTED_FLOWS = Object.freeze([
    'quick_reply',
    'cta_call',
    'cta_url',
    'cta_catalog',
    'catalog_message',
    'cta_copy',
    'galaxy_message',
    'order_status',
    'payment_reminder',
    'booking_confirmation',
    'payment_request',
    'api_signup',
    'inapp_signup',
    'cta_app',
    'form_message',
    'message_with_link'
]);

export const NATIVE_FLOW_BUTTON_LIMIT = Object.freeze({
    quickReply: 10,
    other: 3
});

// ikon tombol native flow yang diketahui digambar WhatsApp (aplikasi seluler saja, Web tidak menggambar)
// DOCUMENT & DEFAULT terverifikasi; REVIEW & PROMOTION teruji komunitas; nilai lain diteruskan apa adanya
export const NATIVE_FLOW_ICONS = Object.freeze([
    'DOCUMENT',
    'DEFAULT',
    'REVIEW',
    'PROMOTION'
]);

export const getNativeFlowName = (buttonName) => NATIVE_FLOW_BUTTON_TO_FLOW[buttonName];

export const isWebSupportedFlow = (buttonName) => {
    const flow = getNativeFlowName(buttonName);
    return flow !== undefined && WEB_SUPPORTED_FLOWS.includes(flow);
};

// validasi daftar tombol native flow: batas jumlah & aturan satu jenis per pesan.
// masalah = error keras (tolak kirim); unsupported = peringatan render Web/iOS.
export const checkNativeFlowButtons = (buttons) => {
    const list = (Array.isArray(buttons) ? buttons : []).map(button => (typeof button === 'string' ? { name: button } : button));
    const problems = [];
    const warnings = [];
    if (!list.length) {
        return { ok: true, limit: NATIVE_FLOW_BUTTON_LIMIT.other, problems, warnings, unsupported: [] };
    }
    const firstIsQuickReply = list[0]?.name === 'quick_reply';
    const limit = firstIsQuickReply ? NATIVE_FLOW_BUTTON_LIMIT.quickReply : NATIVE_FLOW_BUTTON_LIMIT.other;
    if (list.length > limit) {
        problems.push(`WhatsApp Web renders at most ${limit} buttons when the first one is ${firstIsQuickReply ? 'quick_reply' : 'not quick_reply'}, got ${list.length}`);
    }
    const unsupported = [...new Set(list.map(button => button?.name).filter(name => !isWebSupportedFlow(name)))];
    for (const name of unsupported) {
        warnings.push(`"${name}" is not a native flow WhatsApp Web or iOS can render, only Android shows it`);
    }
    const mixesKinds = list.slice(1).some(button => (button?.name === 'quick_reply') !== firstIsQuickReply);
    if (mixesKinds) {
        problems.push('quick_reply buttons cannot be mixed with other button types in one message');
    }
    return { ok: problems.length === 0, limit, problems, warnings, unsupported };
};

// tombol mentah: RawFlowButton('menu_options', { id: 'x', description: 'y' })
export const RawFlowButton = (name, params = {}) => ({
    name,
    buttonParamsJson: JSON.stringify(typeof params === 'string' ? JSON.parse(params || '{}') : params)
});

// ——— pembuat tombol per tipe (dipakai di nativeFlow[] atau lewat sock.*) ———
export const OrderDetailButton = ({ text, orderId, ...params } = {}) => RawFlowButton('review_and_pay', {
    display_text: text || 'Review order',
    ...(orderId != null ? { order_id: orderId } : {}),
    ...params
});
export const ReviewOrderButton = ({ text, orderId, ...params } = {}) => RawFlowButton('review_order', {
    display_text: text || 'Review order',
    ...(orderId != null ? { order_id: orderId } : {}),
    ...params
});
export const MessageWithLinkButton = ({ text, url, merchantUrl, ...params } = {}) => RawFlowButton('open_webview', {
    display_text: text || 'Open link',
    url,
    ...(merchantUrl != null ? { merchant_url: merchantUrl } : {}),
    ...params
});
export const CtaAppButton = ({ text, ...params } = {}) => RawFlowButton('cta_app', {
    display_text: text || 'Open app',
    ...params
});
export const UpstreamCtaAppButton = ({ text, ...params } = {}) => RawFlowButton('upstream_cta_app', {
    display_text: text || 'Open app',
    ...params
});
export const PaymentRequestButton = ({ text, ...params } = {}) => RawFlowButton('payment_request', {
    display_text: text || 'Pay',
    ...params
});
export const MenuOptionButton = ({ text, id, description, icon, ...params } = {}) => RawFlowButton('menu_options', {
    display_text: text,
    ...(id != null ? { id } : {}),
    ...(description != null ? { description } : {}),
    ...(icon != null ? { icon: String(icon).toUpperCase() } : {}),
    ...params
});
export const A2UIReplyActionButton = ({ text, ...params } = {}) => RawFlowButton('a2ui_reply_action', {
    display_text: text,
    ...params
});
export const CtaReminderButton = ({ text, ...params } = {}) => RawFlowButton('cta_reminder', {
    display_text: text || 'Remind me',
    ...params
});
export const CancelReminderButton = ({ text, ...params } = {}) => RawFlowButton('cta_cancel_reminder', {
    display_text: text || 'Cancel reminder',
    ...params
});
export const PsiOptOutsButton = ({ text, ...params } = {}) => RawFlowButton('psi_opt_outs', {
    display_text: text,
    ...params
});
export const OffsiteCardPayButton = ({ text, lastFourDigits, ...params } = {}) => RawFlowButton('offsite_card_pay', {
    display_text: text || 'Pay by card',
    ...(lastFourDigits != null ? { last_four_digits: String(lastFourDigits) } : {}),
    ...params
});
export const CtwaFeedbackButton = ({ text, ...params } = {}) => RawFlowButton('ctwa_lightweight_conversation_feedback', {
    display_text: text,
    ...params
});
export const LocationRequestButton = ({ text, ...params } = {}) => RawFlowButton('send_location', {
    display_text: text || 'Send location',
    ...params
});

// ——— kartu A2UI (bloksWidget im_a2ui) ———
export const A2UI_VERSION = 'v0.9';
export const A2UI_BASIC_CATALOG = 'https://a2ui.org/specification/v0_9/catalogs/basic/catalog.json';
export const A2UI_ROOT_ID = 'root';
export const BLOKS_A2UI_TYPE = 'im_a2ui';

const trimEmpty = (object) => {
    for (const key of Object.keys(object)) {
        if (object[key] === undefined) {
            delete object[key];
        }
    }
    return object;
};

const a2uiNode = (component) => (id, extra = {}) => {
    if (typeof id !== 'string' || id.trim() === '') {
        throw new TypeError('every a2ui component needs a non-empty id');
    }
    return trimEmpty({ id, component, ...extra });
};

export const a2uiText = (id, text, { variant = 'body' } = {}) => a2uiNode('Text')(id, { text: String(text), variant });
export const a2uiImage = (id, url, { variant = 'header', fit = 'cover' } = {}) => {
    if (typeof url !== 'string' || url.trim() === '') {
        throw new TypeError('a2uiImage requires a url');
    }
    return a2uiNode('Image')(id, { url, variant, fit });
};

const a2uiContainer = (component) => (id, children = []) => {
    if (!Array.isArray(children)) {
        throw new TypeError('a2ui container children must be an array of component ids');
    }
    return a2uiNode(component)(id, { children: children.map(String) });
};

export const a2uiColumn = a2uiContainer('Column');
export const a2uiRow = a2uiContainer('Row');

export const a2uiCard = (id, child) => {
    if (typeof child !== 'string' || child.trim() === '') {
        throw new TypeError('a2uiCard takes the id of one child component, not an array');
    }
    return a2uiNode('Card')(id, { child });
};

const A2UI_FALLBACK_KEYS = Object.freeze(['text', 'title', 'label', 'body']);

export const a2uiFallback = (components) => {
    const list = Array.isArray(components) ? components : (components && typeof components === 'object' ? [components] : []);
    return list
        .map(component => A2UI_FALLBACK_KEYS
            .map(key => component?.[key])
            .find(value => typeof value === 'string' && value.trim() !== '') ?? '')
        .filter(Boolean)
        .join('\n');
};

// payload surface A2UI: daftar komponen + id root
export const a2uiSurface = (components, { surfaceId, root = A2UI_ROOT_ID, catalogId, sendDataModel, version = A2UI_VERSION, type, title } = {}) => {
    if (!Array.isArray(components) || components.length === 0) {
        throw new TypeError('a2uiSurface requires at least one component');
    }
    if (!components.some(component => component?.id === root)) {
        throw new TypeError(`a2ui components must include one with id "${root}" to serve as the root`);
    }
    return trimEmpty({
        version,
        type,
        title,
        createSurface: trimEmpty({
            surfaceId: surfaceId ?? 'card-' + randomUUID(),
            root,
            catalogId,
            sendDataModel: sendDataModel === undefined ? undefined : !!sendDataModel,
            components
        })
    });
};

// widget bloks siap tempel di field bloksWidget interactiveMessage
export const buildBloksWidget = (components = [], { uuid, surfaceId, root, catalogId, sendDataModel, version, type, title, fallback, data } = {}) => {
    const id = uuid ?? randomUUID();
    const payload = data ?? a2uiSurface(components, { surfaceId: surfaceId ?? 'card-' + id, root, catalogId, sendDataModel, version, type, title });
    return {
        type: BLOKS_A2UI_TYPE,
        uuid: id,
        fallback: String(fallback ?? a2uiFallback(Array.isArray(components) && components.length ? components : payload)),
        data: typeof payload === 'string' ? payload : JSON.stringify(payload)
    };
};

// kartu native flow penuh dari opsi
const nativeFlowCard = (card = {}) => ({
    nativeFlow: card.buttons || [],
    text: card.text,
    caption: card.caption,
    title: card.title,
    subtitle: card.subtitle,
    footer: card.footer,
    thumbnail: card.thumbnail,
    image: card.image,
    video: card.video,
    document: card.document,
    audioFooter: card.audioFooter,
    offerText: card.offerText,
    offerUrl: card.offerUrl,
    offerCode: card.offerCode,
    offerExpiration: card.offerExpiration,
    optionText: card.optionText,
    optionTitle: card.optionTitle,
    tapTarget: card.tapTarget,
    bloksWidget: card.bloksWidget,
    bizJid: card.bizJid,
    shopSurface: card.shopSurface,
    ...(card.extra || {})
});

// kartu dengan satu tombol tipe flow + tombol tambahan opsional
const flowCard = (button, card = {}) => {
    const buttons = [button, ...(card.extraButtons || [])];
    const report = checkNativeFlowButtons(buttons);
    if (report.problems.length) {
        throw new Error('NativeFlow: ' + report.problems.join('; '));
    }
    return { ...card, buttons };
};

export function attachFlows(sock) {
    // kartu native flow penuh: tombol (shorthand/mentah), banner penawaran, bottom
    // sheet, tap target, bloksWidget A2UI, header media
    sock.NativeFlow = (jid, card = {}, options = {}) => sock.sendMessage(jid, nativeFlowCard(card), options);

    // menu pop-up native (menu_options) — tiap opsi jadi satu tombol
    sock.MenuOptions = (jid, opts = {}) => {
        const options = opts.options || opts.rows || [];
        if (!options.length) {
            throw new Error('MenuOptions: options kosong — berikan array {id, text, description, icon}');
        }
        return sock.NativeFlow(jid, {
            text: opts.text,
            title: opts.title,
            footer: opts.footer,
            image: opts.image,
            buttons: options.map(option => MenuOptionButton(option)),
            ...opts.card
        }, opts.extra);
    };

    // kartu A2UI: komponen dari a2uiText/a2uiImage/a2uiColumn/a2uiRow/a2uiCard
    sock.A2UI = (jid, components, opts = {}) => {
        const widget = buildBloksWidget(components, opts);
        const text = opts.text || widget.fallback;
        return sock.NativeFlow(jid, {
            text,
            title: opts.title,
            footer: opts.footer,
            image: opts.image,
            buttons: opts.buttons || (opts.button ? [opts.button] : []),
            bloksWidget: widget,
            ...opts.card
        }, opts.extra);
    };

    // balasan flow (interactiveResponseMessage) — mensimulasikan tombol yang ditekan
    sock.FlowReply = (jid, reply = {}, options = {}) => sock.sendMessage(jid, {
        flowReply: {
            text: reply.text,
            name: reply.name,
            paramsJson: typeof reply.paramsJson === 'string'
                ? reply.paramsJson
                : JSON.stringify(reply.params || {}),
            format: reply.format,
            version: reply.version
        }
    }, options);

    // permintaan lokasi native (requestLocationMessage) — meminta lokasi lawan chat
    sock.LocationRequest = (jid, options = {}) => {
        const userJid = sock.user?.id;
        if (!userJid) {
            throw new Error('LocationRequest: bot belum connect.');
        }
        const message = generateWAMessageFromContent(jid, {
            requestLocationMessage: {}
        }, { userJid, ...(options.quoted ? { quoted: options.quoted } : {}) });
        return sock.relayMessage(jid, message.message, { messageId: message.key.id })
            .then(() => message);
    };

    // kartu per tipe flow — 13 tipe wajib
    sock.OrderDetail = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(OrderDetailButton(card.button || {}), card), options);
    sock.ReviewOrder = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(ReviewOrderButton(card.button || {}), card), options);
    sock.MessageWithLink = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(MessageWithLinkButton(card.button || {}), card), options);
    sock.CtaApp = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(CtaAppButton(card.button || {}), card), options);
    sock.UpstreamCtaApp = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(UpstreamCtaAppButton(card.button || {}), card), options);
    sock.PaymentRequestFlow = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(PaymentRequestButton(card.button || {}), card), options);
    sock.CtaReminder = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(CtaReminderButton(card.button || {}), card), options);
    sock.CancelReminder = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(CancelReminderButton(card.button || {}), card), options);
    sock.PsiOptOuts = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(PsiOptOutsButton(card.button || {}), card), options);
    sock.OffsiteCardPay = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(OffsiteCardPayButton(card.button || {}), card), options);
    sock.CtwaFeedback = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(CtwaFeedbackButton(card.button || {}), card), options);
    sock.LocationRequestFlow = (jid, card = {}, options = {}) => sock.NativeFlow(jid, flowCard(LocationRequestButton(card.button || {}), card), options);
    sock.A2UIReply = (jid, components, opts = {}) => sock.A2UI(jid, components, {
        ...opts,
        buttons: opts.buttons || [A2UIReplyActionButton(opts.button || { text: opts.buttonText })]
    });
}
