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
    ViewOnce: {
        info(message: unknown): unknown;
        download(message: unknown): Promise<{ buffer: Buffer; type: string; mimetype: string }>;
        send(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        sendExtension(jid: string, content: unknown, options?: unknown): Promise<unknown>;
        resend(jid: string, quotedMessage: unknown, options?: unknown): Promise<unknown>;
    };
    Ephemeral: {
        send(jid: string, content: unknown, options?: { expiration?: number }): Promise<unknown>;
    };
}
