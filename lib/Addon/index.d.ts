// @zporskie/z-baileys by ZporSkie
export * from "./http-error.js";
export * from "./keyed-db.js";
export * from "./link-preview.js";

export interface CacheInstance {
    get(key: any): any;
    has(key: any): boolean;
    set(key: any, value: any): any;
    delete(key: any): boolean;
    clear(): void;
    flushAll(): void;
    readonly size: number;
    keys(): any[];
}

export interface MutexInstance {
    runExclusive<T>(task: () => T | Promise<T>): Promise<T>;
}

export interface QueueInstance {
    add<T>(fn: () => T | Promise<T>): Promise<T>;
    size(): number;
    pending(): number;
}

export declare const createMutex: () => MutexInstance;
export declare const createQueue: (concurrency?: number) => QueueInstance;
export declare const createCache: (opts?: { ttl?: number }) => CacheInstance;

export interface ZipEntry {
    name: string;
    data: Buffer | Uint8Array | string;
}

export declare const createZip: (files: ZipEntry[] | ZipEntry) => Promise<Buffer>;

export declare const sniffFileType: (buffer: Buffer) => { mime: string | undefined; ext: string | undefined };
export declare const detectFileType: (filePath: string) => Promise<{ mime: string | undefined; ext: string | undefined }>;
export declare const getFile: (buffer: Buffer) => Promise<string>;
export declare const getAudioWaveform: (filePath: string) => Promise<{ durationSeconds: number; waveform: number[] }>;
export declare const detectMediaInfo: (input: Buffer | string) => Promise<{ mime: string | undefined; ext: string | undefined; size: number; width?: number; height?: number }>;

export interface QROptions {
    small?: boolean;
    ecc?: 'L' | 'M' | 'Q' | 'H';
}

export declare const renderQRTerminal: (text: string, options?: QROptions) => string;
export declare const encodeQR: (text: string, options?: QROptions) => Promise<{ ascii: string; terminal: string }>;
