// @zporskie/z-baileys by ZporSkie
// Interactive card: Card + FlowButton + Flow (WhatsApp Flows).
export function attachInteractive(sock) {
    // Tombol native mentah: FlowButton('flow', { flow_id: '...', flow_cta: 'Buka' })
    sock.FlowButton = (name, params) => ({
        name,
        buttonParamsJson: JSON.stringify(params)
    });

    // Card interaktif: tombol quick_reply/copy/url/call/single_select ATAU tombol
    // mentah dari FlowButton() (flow, catalog, wa_payment, dll).
    sock.Card = (jid, card = {}, options = {}) => sock.sendMessage(jid, {
        nativeFlow: card.buttons || [],
        text: card.text,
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
        bizJid: card.bizJid,
        shopSurface: card.shopSurface,
        ...card.extra
    }, options);

    // WhatsApp Flows: form bisnis interaktif di dalam chat.
    // butuh flowId dari Meta Business; screen default 'MAIN'.
    sock.Flow = (jid, flow = {}, options = {}) => {
        const payload = flow.data || {};
        if (flow.successUrl) {
            payload.on_open = payload.on_open || {};
            payload.on_open.success_url = flow.successUrl;
        }
        const button = sock.FlowButton('flow', {
            flow_id: flow.flowId,
            flow_cta: flow.cta || 'Buka',
            flow_action: flow.action || 'navigate',
            flow_action_payload: {
                screen: flow.screen || 'MAIN',
                ...(flow.data ? { data: payload } : {})
            },
            ...(flow.mode ? { screen_mode: flow.mode } : {})
        });
        return sock.Card(jid, {
            text: flow.text,
            title: flow.title,
            subtitle: flow.subtitle,
            footer: flow.footer,
            image: flow.image,
            buttons: [button, ...(flow.extraButtons || [])]
        }, options);
    };
}
