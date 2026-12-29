// @zporskie/z-baileys by ZporSkie
// Rich Message: Button, List, Carousel, Rich (code/table), AI Icon & AI Rich
import { randomUUID } from 'node:crypto';
import { generateWAMessageFromContent } from '../Utils/index.js';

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
    text: text => aiLayout('Single', { messageText: String(text), __typename: 'GenAIMarkdownTextUXPrimitive' }),
    code: (code, language = '') => aiLayout('Single', { code: String(code), language, __typename: 'GenAICodeUXPrimitive' }),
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
        return aiLayout('Single', { messageText: body, inline_entities: entities, __typename: 'GenAIMarkdownTextUXPrimitive' });
    },
    thinking: (title, icon = 'THINKING', inProgress = true) => aiLayout('Single', { title, icon, is_in_progress: inProgress, __typename: 'GenAIBotThinkingStatusPrimitive' }),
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

    sock.Rich = (jid, message, options = {}) => sock.sendMessage(jid, {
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

    sock.AIRich = async (jid, sections, options = {}) => {
        const userJid = sock.user?.id;
        if (!userJid) {
            throw new Error('AIRich: bot belum connect. Panggil setelah connection open.');
        }
        const allSections = options.footer
            ? [...sections, aiLayout('Single', { messageText: options.footer, __typename: 'GenAIMetadataTextPrimitive' })]
            : sections;
        const content = {
            messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2,
                botMetadata: {
                    botResponseId: randomUUID(),
                    ...(options.title ? { messageDisclaimerText: options.title } : {})
                }
            },
            botForwardedMessage: {
                message: {
                    richResponseMessage: {
                        messageType: 1,
                        submessages: [],
                        unifiedResponse: {
                            data: Buffer.from(stringifyEscaped({ response_id: randomUUID(), sections: allSections })).toString('base64')
                        },
                        contextInfo: {
                            forwardingScore: 1,
                            isForwarded: true,
                            forwardedAiBotMessageInfo: { botJid: AI_BOT_JID },
                            forwardOrigin: 4,
                            botMessageSharingInfo: { botEntryPointOrigin: 31, forwardScore: 1 }
                        }
                    }
                }
            }
        };
        const message = generateWAMessageFromContent(jid, content, {
            userJid,
            quoted: options.quoted,
            messageId: options.messageId
        });
        await sock.relayMessage(jid, message.message, { messageId: message.key.id });
        return message;
    };

    sock.AIIcon = (jid, title = 'AI sedang berpikir...', options = {}) => sock.AIRich(jid, [
        AiSections.thinking(title, options.icon || 'THINKING', options.inProgress !== false)
    ], options);
}
