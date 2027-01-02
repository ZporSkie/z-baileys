// @zporskie/z-baileys by ZporSkie
import type { Readable } from 'node:stream';

export type MediaInput = Buffer | string | Readable | { url: Buffer | string } | { stream: Readable } | { sticker: Buffer };

export interface StickerOptions {
    pack?: string;
    author?: string;
    emojis?: string[];
    width?: number;
    height?: number;
    quality?: number;
    'sticker-pack-id'?: string;
    'sticker-pack-name'?: string;
    'sticker-pack-publisher'?: string;
}

export interface SoundSticker {
    sticker: Buffer;
    sound: Buffer;
}

export interface TikDlResult {
    video: string;
    audio: string;
    cover: string;
    author: {
        nickname: string;
        username: string;
        avatar: string;
    };
    caption: string;
    server: string;
}

export interface CallPlayerHandle {
    callId: string;
    state(): string;
    pause(): void;
    resume(): void;
    stop(): Promise<void>;
}

export interface CustomPairRequestOptions {
    code?: string;
    log?: boolean;
}

export interface AiRichSection {
    view_model: Record<string, unknown>;
}

export interface SendAiRichOptions {
    title?: string;
    footer?: string;
    quoted?: unknown;
    messageId?: string;
}

export interface PollOptions {
    name: string;
    values: string[];
    selectableCount?: number;
    canAddOption?: boolean;
    hideVoter?: boolean;
    toAnnouncementGroup?: boolean;
    endDate?: Date | string | number;
    extra?: unknown;
}

export interface QuizOptions {
    name: string;
    values: string[];
    correctAnswer: string | number;
    hideVoter?: boolean;
    extra?: unknown;
}

export interface LocationOptions {
    latitude: number;
    longitude: number;
    name?: string;
    address?: string;
    url?: string;
    extra?: unknown;
}

export interface LiveLocationOptions {
    latitude: number;
    longitude: number;
    accuracyInMeters?: number;
    speedInMps?: number;
    heading?: number;
    caption?: string;
    sequenceNumber?: number;
    extra?: unknown;
}

export interface ContactOptions {
    name: string;
    number: string;
    organization?: string;
}

export interface EventOptions {
    name: string;
    description?: string;
    startDate: Date | string | number;
    endDate?: Date | string | number;
    location?: unknown;
    extraGuestsAllowed?: number;
    isCancelled?: boolean;
    call?: 'audio' | 'video';
    extra?: unknown;
}

export interface ProductOptions {
    productImageId?: string;
    productId?: string;
    title?: string;
    description?: string;
    price?: number;
    currency?: string;
    url?: string;
    imageCount?: number;
    businessOwnerJid?: string;
    extra?: unknown;
}

export interface NativeFlowButtonLike {
    text?: string;
    buttonText?: string;
    id?: string;
    copy?: string;
    url?: string;
    call?: string;
    sections?: unknown[];
    name?: string;
    buttonParamsJson?: string;
    icon?: string;
    useWebview?: boolean;
}

export interface NativeFlowCard {
    text?: string;
    caption?: string;
    title?: string;
    subtitle?: string;
    footer?: string;
    thumbnail?: MediaInput;
    image?: MediaInput;
    video?: MediaInput;
    document?: MediaInput;
    audioFooter?: MediaInput;
    offerText?: string;
    offerUrl?: string;
    offerCode?: string;
    offerExpiration?: number;
    optionText?: string;
    optionTitle?: string;
    tapTarget?: {
        title?: string;
        description?: string;
        canonicalUrl?: string;
        domain?: string;
        buttonIndex?: number;
    };
    bloksWidget?: Record<string, unknown>;
    bizJid?: string;
    shopSurface?: number;
    buttons?: NativeFlowButtonLike[];
    extraButtons?: unknown[];
    extra?: Record<string, unknown>;
}

export interface FlowCardOptions extends NativeFlowCard {
    button?: Record<string, unknown>;
}

export interface MenuOptionItem {
    id?: string;
    text?: string;
    description?: string;
    icon?: string;
}

export interface MenuOptionsParams {
    title?: string;
    text?: string;
    footer?: string;
    image?: MediaInput;
    options?: MenuOptionItem[];
    rows?: MenuOptionItem[];
    card?: Record<string, unknown>;
    extra?: unknown;
}

export interface A2UIComponent {
    id: string;
    component: string;
    [key: string]: unknown;
}

export interface A2UISendOptions {
    buttons?: NativeFlowButtonLike[];
    button?: Record<string, unknown>;
    buttonText?: string;
    title?: string;
    footer?: string;
    text?: string;
    image?: MediaInput;
    card?: Record<string, unknown>;
    extra?: unknown;
    [key: string]: unknown;
}

export interface RichHtmlOptions {
    title?: string;
    label?: string;
    trustedSources?: string[];
    height?: number;
    autoHeight?: boolean | Record<string, number>;
    scrollButtons?: boolean | Record<string, unknown>;
    guard?: boolean | 'warn';
    [key: string]: unknown;
}

export interface ZporSkieFunctions {
    Sticker(media: MediaInput, options?: StickerOptions): Promise<Buffer>;
    StickerGif(media: MediaInput, options?: StickerOptions): Promise<Buffer>;
    StickerAudio(media: MediaInput, audio: MediaInput, options?: StickerOptions): Promise<SoundSticker>;
    sendSticker(jid: string, media: MediaInput, options?: StickerOptions & { quoted?: unknown }): Promise<unknown>;
    sendStickerGif(jid: string, media: MediaInput, options?: StickerOptions & { quoted?: unknown }): Promise<unknown>;
    sendStickerAudio(jid: string, media: MediaInput, audio: MediaInput, options?: StickerOptions & { quoted?: unknown }): Promise<{ sticker: unknown; sound: unknown }>;
    CallPlayer(jid: string, audio: MediaInput): Promise<CallPlayerHandle>;
    getCallManager(): Promise<unknown>;
    TikDl(url: string): Promise<TikDlResult>;
    CustomPairRequest(phoneNumber: string, options?: CustomPairRequestOptions): Promise<string>;
    PairRequest(phoneNumber: string, options?: CustomPairRequestOptions): Promise<string>;
    Newsletter: {
        create(name: string, description?: string): Promise<unknown>;
        follow(jid: string): Promise<unknown>;
        unfollow(jid: string): Promise<unknown>;
        send(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        metadata(jid: string): Promise<unknown>;
        messages(jid: string, count?: number): Promise<unknown>;
        react(jid: string, serverId: string, reaction?: string): Promise<unknown>;
        mute(jid: string): Promise<unknown>;
        unmute(jid: string): Promise<unknown>;
        updateName(jid: string, name: string): Promise<unknown>;
        updateDescription(jid: string, description: string): Promise<unknown>;
        updatePicture(jid: string, image: unknown): Promise<unknown>;
        removePicture(jid: string): Promise<unknown>;
        subscribers(jid: string): Promise<unknown>;
        subscribed(): Promise<unknown>;
        delete(jid: string): Promise<unknown>;
    };
    Channel: ZporSkieFunctions['Newsletter'];
    Group: {
        create(subject: string, participants: string[]): Promise<unknown>;
        metadata(jid: string): Promise<unknown>;
        update(jid: string, settings: Record<string, unknown>): Promise<unknown>;
        invite(jid: string): Promise<string>;
        inviteInfo(code: string): Promise<unknown>;
        join(link: string): Promise<unknown>;
        revokeInvite(jid: string): Promise<string>;
        add(jid: string, participants: string[]): Promise<unknown>;
        kick(jid: string, participants: string[]): Promise<unknown>;
        promote(jid: string, participants: string[]): Promise<unknown>;
        demote(jid: string, participants: string[]): Promise<unknown>;
        leave(jid: string): Promise<void>;
        participants(jid: string): Promise<unknown>;
        admins(jid: string): Promise<unknown>;
        status(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        theme(jid: string, theme: { colorScheme?: string; wallpaper?: Record<string, unknown> }): Promise<unknown>;
        removeTheme(jid: string): Promise<unknown>;
    };
    Chat: {
        send(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        read(input: unknown): Promise<void>;
        typing(jid: string): Promise<void>;
        stopTyping(jid: string): Promise<void>;
        recording(jid: string): Promise<void>;
        stopRecording(jid: string): Promise<void>;
        presence(jid: string, type: string): Promise<void>;
        profilePicture(jid: string, type?: string): Promise<unknown>;
        block(jid: string): Promise<void>;
        unblock(jid: string): Promise<void>;
        delete(key: unknown): Promise<unknown>;
    };
    Button(jid: string, message: unknown, options?: unknown): Promise<unknown>;
    List(jid: string, message: unknown, options?: unknown): Promise<unknown>;
    Carousel(jid: string, message: unknown, options?: unknown): Promise<unknown>;
    Rich(jid: string, message: unknown, options?: unknown): Promise<unknown>;
    AIRich(jid: string, sections: AiRichSection[], options?: SendAiRichOptions): Promise<unknown>;
    AIIcon(jid: string, title?: string, options?: SendAiRichOptions): Promise<unknown>;
    Poll(jid: string, opts: PollOptions, extra?: unknown): Promise<unknown>;
    Quiz(jid: string, opts: QuizOptions, extra?: unknown): Promise<unknown>;
    Location(jid: string, opts: LocationOptions, extra?: unknown): Promise<unknown>;
    LiveLocation(jid: string, opts: LiveLocationOptions, extra?: unknown): Promise<unknown>;
    Contact(jid: string, opts: ContactOptions, extra?: unknown): Promise<unknown>;
    Contacts(jid: string, list: ContactOptions[], extra?: unknown): Promise<unknown>;
    React(jid: string, key: unknown, emoji?: string): Promise<unknown>;
    Edit(jid: string, key: unknown, content: unknown): Promise<unknown>;
    Forward(jid: string, message: unknown, force?: boolean): Promise<unknown>;
    Album(jid: string, items: unknown[], extra?: unknown): Promise<unknown>;
    Event(jid: string, opts: EventOptions): Promise<unknown>;
    Pin(jid: string, key: unknown, seconds?: number): Promise<unknown>;
    Unpin(jid: string, key: unknown): Promise<unknown>;
    Keep(jid: string, key: unknown): Promise<unknown>;
    Unkeep(jid: string, key: unknown): Promise<unknown>;
    Status(content: unknown, to?: string[] | 'all', extra?: unknown): Promise<unknown>;
    Product(jid: string, opts: ProductOptions): Promise<unknown>;
    ViewOnce: {
        info(message: unknown): unknown;
        download(message: unknown): Promise<{ buffer: Buffer; type: string; mimetype: string }>;
        send(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        sendExtension(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        resend(jid: string, quotedMessage: unknown, options?: unknown): Promise<unknown>;
    };
    RVO: {
        send(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        sendExtension(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        info(message: unknown): unknown;
        download(message: unknown): Promise<{ buffer: Buffer; type: string; mimetype: string }>;
        resend(jid: string, quotedMessage: unknown, options?: unknown): Promise<unknown>;
        reply(target: unknown, quotedMessage?: unknown): Promise<unknown>;
    };
    Ephemeral: {
        send(jid: string, content: unknown, options?: { expiration?: number }): Promise<unknown>;
    };
    VideoNote(source: MediaInput, target: string, options?: {
        seconds?: number;
        jpegThumbnail?: Buffer;
        caption?: string;
        quoted?: unknown;
        extra?: Record<string, unknown>;
    }): Promise<unknown>;
    sendVideoNote(jid: string, source: MediaInput, options?: Record<string, unknown>): Promise<unknown>;
    StickerPackMessage(jid: string, options: {
        stickers: (MediaInput | {
            data: MediaInput;
            isLottie?: boolean;
            emojis?: string[];
            accessibilityLabel?: string;
        })[];
        cover: MediaInput;
        name?: string;
        publisher?: string;
        description?: string;
        quoted?: unknown;
        extra?: Record<string, unknown>;
    }): Promise<unknown>;
    sendStickerPack(jid: string, options?: Record<string, unknown>): Promise<unknown>;
    CopyCode(jid: string, text: string, code: string, options?: {
        buttonText?: string;
        title?: string;
        footer?: string;
        extra?: Record<string, unknown>;
    }): Promise<unknown>;
    GroupStatus(jid: string, content: unknown, options?: { statusAudience?: { audienceType?: number; listName?: string; listEmoji?: string } }): Promise<unknown>;
    CekDevice(target: string, options?: { message?: unknown; msg?: unknown; key?: { id: string } }): Promise<{
        jid: string;
        exists: boolean;
        lid: string | null;
        about: string | null;
        aboutSetAt: Date | null;
        business: boolean;
        devices: { id: number; role: string; isHosted: boolean }[];
        deviceCount: number;
        phoneDeviceFound: boolean;
        platform?: string;
    }>;
    CekNomor(input: string | string[], options?: { devices?: boolean }): Promise<CekNomorResult | CekNomorResult[]>;
    NativeFlow(jid: string, card?: NativeFlowCard, options?: unknown): Promise<unknown>;
    MenuOptions(jid: string, opts: MenuOptionsParams): Promise<unknown>;
    A2UI(jid: string, components: A2UIComponent[], opts?: A2UISendOptions): Promise<unknown>;
    A2UIReply(jid: string, components: A2UIComponent[], opts?: A2UISendOptions): Promise<unknown>;
    FlowReply(jid: string, reply: {
        text?: string;
        name?: string;
        params?: Record<string, unknown>;
        paramsJson?: string;
        format?: unknown;
        version?: number;
    }, options?: unknown): Promise<unknown>;
    LocationRequest(jid: string, options?: { quoted?: unknown }): Promise<unknown>;
    LocationRequestFlow(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    RichHtml(jid: string, html: string, options?: RichHtmlOptions): Promise<unknown>;
    OrderDetail(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    ReviewOrder(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    MessageWithLink(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    CtaApp(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    UpstreamCtaApp(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    PaymentRequestFlow(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    CtaReminder(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    CancelReminder(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    PsiOptOuts(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    OffsiteCardPay(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
    CtwaFeedback(jid: string, card?: FlowCardOptions, options?: unknown): Promise<unknown>;
}

export interface CekNomorResult {
    jid: string;
    number: string;
    exists: boolean;
    registered: boolean;
    recycled: boolean;
    banned: boolean;
    history: 'known' | 'unknown';
    lid: string | null;
    lidChanged: boolean;
    deviceCount: number;
    checkedAt: string;
}
