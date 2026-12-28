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
        title: message.title,
        subtitle: message.subtitle,
        footer: message.footer,
        image: message.image,
        video: message.video,
        document: message.document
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
        footerText: message.footer,
        disclaimerText: message.disclaimer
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
