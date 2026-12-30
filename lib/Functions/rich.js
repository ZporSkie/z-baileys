// @zporskie/z-baileys by ZporSkie
// Rich Message: Button, List, Carousel, Rich (code/table), AIRich + submessage,
// CopyCode, AI Icon. AIRich mengirim dua stanza (pesan + suntingan type 14) supaya
// kartunya langsung tampil tanpa unduhan.
import { randomUUID } from 'node:crypto';
import { generateWAMessageFromContent } from '../Utils/index.js';
import { generateMessageIDV2 } from '../Utils/generics.js';
import { tokenizeCode } from '../Utils/rich-message-utils.js';
import { checkHtmlApp, lockHeight, autoHeight, scrollControls } from '../Utils/html-app.js';

export const AI_RICH_HTML_PRIMITIVE = 'GenAIaeacdsnwHtmlPrimitive';

const AI_BOT_JID = '867051314767696@bot';
const LAYOUT_FIELDS = {
    Single: 'primitive',
    Grid: 'primitives',
    HScroll: 'primitives',
    VStack: 'primitives',
    ActionRow: 'primitives',
    AddonAction: 'primitives',
    FlexibleCountGrid: 'primitives',
    RichListItem: 'text_content',
    MultipleResponse: 'responses',
    IGSuggestedBloomCard: 'primitives'
};

export function aiLayout(name, primitive) {
    const field = LAYOUT_FIELDS[name] || (Array.isArray(primitive) ? 'primitives' : 'primitive');
    return {
        view_model: {
            [field]: primitive,
            __typename: `GenAI${name}LayoutViewModel`
        }
    };
}

export const AiSections = {
    text: (text, options = {}) => aiLayout('Single', {
        text: String(text),
        ...(options.inlineEntities?.length ? { inline_entities: options.inlineEntities } : {}),
        __typename: 'GenAIMarkdownTextUXPrimitive'
    }),
    code: (code, language = 'javascript') => aiLayout('Single', {
        language,
        code_blocks: tokenizeCode(String(code), language).map(block => ({
            content: block.codeContent,
            type: ['DEFAULT', 'KEYWORD', 'METHOD', 'STRING', 'NUMBER', 'COMMENT'][block.highlightType] || 'DEFAULT'
        })),
        __typename: 'GenAICodeUXPrimitive'
    }),
    divider: () => aiLayout('Single', { divider_type: 'HORIZONTAL_LINE', __typename: 'GenAIDividerPrimitive' }),
    spacer: (spacing = 1) => aiLayout('Single', { spacing, __typename: 'GenAISpacerPrimitive' }),
    image: (url, fallbackUrl = '') => aiLayout('Single', {
        full_image: { url, url_fallback: fallbackUrl },
        preview_image: { url, url_fallback: fallbackUrl },
        __typename: 'GenAIImagePrimitive'
    }),
    gridImages: images => aiLayout('FlexibleCountGrid', images.map(({ url, fallbackUrl = '' }) => ({
        full_image: { url, url_fallback: fallbackUrl },
        preview_image: { url, url_fallback: fallbackUrl },
        __typename: 'GenAIImagePrimitive'
    }))),
    table: (title, rows) => aiLayout('Single', {
        title,
        rows: rows.map((row, index) => ({
            is_header: index === 0,
            cells: row,
            markdown_cells: row.map(cell => ({ text: String(cell) })),
            __typename: 'GenAITableUXRow'
        })),
        __typename: 'GenAITableUXPrimitive'
    }),
    citation: (text, sources = []) => {
        const entities = sources.map((source, index) => ({
            key: 'SS_' + index,
            metadata: {
                reference_id: index + 1,
                reference_url: source.url,
                reference_title: source.title || source.url,
                reference_display_name: source.displayName || source.title || 'Sumber',
                sources: source.name ? [{
                    source_type: 'THIRD_PARTY',
                    source_display_name: source.name,
                    source_subtitle: source.subtitle || '',
                    source_url: source.url
                }] : [],
                __typename: 'GenAISearchCitationItem'
            }
        }));
        let body = String(text);
        for (const entity of entities) {
            body += ` {{${entity.key}}}¹{{/${entity.key}}} `;
        }
        return aiLayout('Single', { text: body, inline_entities: entities, __typename: 'GenAIMarkdownTextUXPrimitive' });
    },
    thinking: (title, icon = 'THINKING', inProgress = true) => aiLayout('Single', { title, icon, is_in_progress: inProgress, __typename: 'GenAIBotThinkingStatusPrimitive' }),
    // payload HTML — halaman web mini di dalam bubble (rich message payloadhtml)
    html: (html, { trustedSources, height } = {}) => aiLayout('Single', {
        payload: height === undefined ? String(html) : lockHeight(height) + html,
        ...(Array.isArray(trustedSources) && trustedSources.length ? { trusted_sources: trustedSources.map(String) } : {}),
        __typename: AI_RICH_HTML_PRIMITIVE
    }),
    actionList: rows => aiLayout('Single', {
        rows: rows.map(row => ({
            title: row.title,
            subtitle: row.subtitle || '',
            icon: row.icon,
            url: row.url,
            row_type: row.rowType || 'ACTION',
            __typename: 'GenAIActionListRow'
        })),
        __typename: 'GenAIActionListPrimitive'
    })
};

function stringifyEscaped(value) {
    return JSON.stringify(value).replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
}

const UNIFIED_HIGHLIGHT = { DEFAULT: 0, KEYWORD: 1, METHOD: 2, STRING: 3, NUMBER: 4, COMMENT: 5 };

function submessageFromPrimitive(primitive) {
    switch (primitive.__typename) {
        case 'GenAIMarkdownTextUXPrimitive':
            return { messageType: 2, messageText: primitive.text ?? primitive.messageText ?? '' };
        case 'GenAIMetadataTextPrimitive':
            return { messageType: 2, messageText: primitive.text ?? '' };
        case 'GenAICodeUXPrimitive': {
            const blocks = (primitive.code_blocks || []).map(block => ({
                codeContent: block.content,
                highlightType: UNIFIED_HIGHLIGHT[block.type] ?? 0
            }));
            return { messageType: 5, codeMetadata: { codeLanguage: primitive.language || 'javascript', codeBlocks: blocks } };
        }
        case 'GenAITableUXPrimitive': {
            const rows = (primitive.rows || []).map(row => ({
                isHeading: !!row.is_header,
                items: row.cells || []
            }));
            return { messageType: 4, tableMetadata: { title: primitive.title || '', rows } };
        }
        default:
            return undefined;
    }
}

function submessageFromSection(section) {
    const vm = section?.view_model;
    if (Array.isArray(vm?.primitives)) {
        const texts = vm.primitives.map(submessageFromPrimitive).filter(Boolean);
        if (!texts.length) {
            return undefined;
        }
        return texts.length === 1
            ? texts[0]
            : { messageType: 2, messageText: texts.map(t => t.messageText).join('\n') };
    }
    if (vm?.primitive) {
        return submessageFromPrimitive(vm.primitive);
    }
    return undefined;
}

function richContextInfo(options) {
    const forward = {
        forwardingScore: 1,
        isForwarded: true,
        forwardedAiBotMessageInfo: { botJid: options.botJid || AI_BOT_JID },
        forwardOrigin: 4,
        botMessageSharingInfo: { botEntryPointOrigin: 31, forwardScore: 1 }
    };
    const quoted = options.quoted;
    const quotedInfo = quoted
        ? {
            stanzaId: quoted.key?.id || quoted.id,
            participant: quoted.key?.participant || quoted.participant || quoted.key?.remoteJid,
            quotedType: 0,
            ...(quoted.message ? { quotedMessage: quoted.message } : {})
        }
        : {};
    return { ...forward, ...quotedInfo };
}

function buildRichPayload(sections, options = {}) {
    const allSections = options.footer
        ? [...sections, aiLayout('Single', { text: options.footer, __typename: 'GenAIMetadataTextPrimitive' })]
        : sections;
    const submessages = options.submessages
        ? options.submessages
        : allSections.map(submessageFromSection).filter(Boolean);
    return {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: {
                botResponseId: options.responseId || randomUUID(),
                ...(options.title ? { messageDisclaimerText: options.title } : {})
            }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages,
                    unifiedResponse: {
                        data: Buffer.from(stringifyEscaped({
                            response_id: options.responseId || randomUUID(),
                            sections: allSections
                        })).toString('base64')
                    },
                    contextInfo: richContextInfo(options)
                }
            }
        }
    };
}

// suntingan protocolMessage type 14 — bikin kartu rich tampil penuh tanpa unduhan
export async function relayRichEdit(sock, jid, targetId, content, options = {}) {
    const protocolMessage = {
        key: { remoteJid: jid, fromMe: true, id: targetId },
        type: 14,
        editedMessage: content
    };
    const message = generateWAMessageFromContent(jid, { botForwardedMessage: { message: { protocolMessage } } }, {
        userJid: sock.user?.id,
        messageId: options.editId || generateMessageIDV2()
    });
    await sock.relayMessage(jid, message.message, { messageId: message.key.id });
    return message;
}

export function attachRich(sock) {
    sock.Button = (jid, message, options = {}) => sock.sendMessage(jid, {
        nativeFlow: message.buttons,
        text: message.text,
        caption: message.caption,
        title: message.title,
        subtitle: message.subtitle,
        footer: message.footer,
        thumbnail: message.thumbnail,
        image: message.image,
        video: message.video,
        document: message.document,
        audioFooter: message.audioFooter,
        offerText: message.offerText,
        offerUrl: message.offerUrl,
        offerCode: message.offerCode,
        offerExpiration: message.offerExpiration,
        optionText: message.optionText,
        optionTitle: message.optionTitle,
        bizJid: message.bizJid,
        shopSurface: message.shopSurface
    }, options);

    sock.List = (jid, message, options = {}) => sock.sendMessage(jid, {
        sections: message.sections,
        buttonText: message.buttonText || 'Pilih',
        title: message.title,
        footer: message.footer,
        text: message.text
    }, options);

    sock.Carousel = (jid, message, options = {}) => sock.sendMessage(jid, {
        cards: message.cards,
        text: message.text,
        footer: message.footer
    }, options);

    // Tombol salin kode native (cta_copy) sekali panggil — tanpa menyiapkan nativeFlow sendiri.
    sock.CopyCode = (jid, text, code, options = {}) => sock.sendMessage(jid, {
        text: text || `Kode: ${code}`,
        nativeFlow: [{ text: options.buttonText || 'Salin Kode', copy: String(code) }],
        title: options.title,
        footer: options.footer
    }, options.extra);

    sock.Rich = async (jid, message, options = {}) => {
        const sent = await sock.sendMessage(jid, {
            headerText: message.header,
            contentText: message.text,
            code: message.code,
            language: message.language,
            table: message.table,
            noHeading: message.noHeading,
            links: message.links,
            inlineImage: message.inlineImage,
            imageText: message.imageText,
            tapLinkUrl: message.tapLinkUrl,
            alignment: message.alignment,
            latex: message.latex,
            items: message.items,
            title: message.title,
            footerText: message.footer,
            disclaimerText: message.disclaimer,
            richResponse: message.richResponse
        }, options);
        // bypassDownload: stanza kedua (suntingan type 14) supaya kartu tampil tanpa unduhan
        if (options.bypassDownload !== false && sent?.key?.id && sent?.message) {
            try {
                await relayRichEdit(sock, jid, sent.key.id, sent.message, options);
            }
            catch (error) {
                error.relayedKey = sent.key;
                throw error;
            }
        }
        return sent;
    };

    sock.AIRich = async (jid, sections, options = {}) => {
        const userJid = sock.user?.id;
        if (!userJid) {
            throw new Error('AIRich: bot belum connect. Panggil setelah connection open.');
        }
        const content = buildRichPayload(sections, options);
        const message = generateWAMessageFromContent(jid, content, {
            userJid,
            quoted: options.quoted,
            messageId: options.messageId
        });
        await sock.relayMessage(jid, message.message, { messageId: message.key.id });
        if (options.bypassDownload !== false) {
            try {
                await relayRichEdit(sock, jid, message.key.id, message.message, options);
            }
            catch (error) {
                error.relayedKey = message.key;
                throw error;
            }
        }
        return message;
    };

    sock.AIIcon = (jid, title = 'AI sedang berpikir...', options = {}) => sock.AIRich(jid, [
        AiSections.thinking(title, options.icon || 'THINKING', options.inProgress !== false)
    ], options);

    // rich message payloadhtml — halaman HTML di dalam bubble kartu rich
    sock.RichHtml = (jid, html, options = {}) => {
        if (typeof html !== 'string' || html.trim() === '') {
            throw new TypeError('RichHtml: HTML kosong — berikan string halaman.');
        }
        if (options.autoHeight && options.height !== undefined) {
            throw new TypeError('RichHtml: pilih height ATAU autoHeight, jangan keduanya.');
        }
        let page = html;
        if (options.autoHeight) {
            page = autoHeight(options.autoHeight === true ? undefined : options.autoHeight) + page;
        }
        if (options.scrollButtons) {
            page += scrollControls(options.scrollButtons === true ? undefined : options.scrollButtons);
        }
        if (options.guard !== false) {
            const report = checkHtmlApp(page, { height: options.height });
            const log = line => sock.logger?.warn({ jid }, 'RichHtml: ' + line);
            if (options.guard === true && !report.ok) {
                throw new TypeError('RichHtml: halaman akan bermasalah di WebView:\n  ' + report.problems.join('\n  '));
            }
            report.problems.forEach(log);
            if (options.guard === 'warn') {
                report.warnings.forEach(log);
            }
        }
        const label = options.label || 'Halaman HTML';
        return sock.AIRich(jid, [
            AiSections.html(page, { trustedSources: options.trustedSources, height: options.height })
        ], {
            ...options,
            title: options.title,
            submessages: [{ messageType: 2, messageText: label }]
        });
    };
}
