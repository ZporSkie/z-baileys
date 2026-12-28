// @zporskie/z-baileys by ZporSkie
// Utilitas async: cache TTL, mutex, dan queue berbasis Promise.

export const createMutex = () => {
    let tail = Promise.resolve();
    const runExclusive = (task) => {
        const run = tail.then(() => task());
        tail = run.then(() => undefined, () => undefined);
        return run;
    };
    return { runExclusive };
};

export const createQueue = (concurrency = 1) => {
    const limit = Math.max(1, concurrency);
    const pending = [];
    let active = 0;
    const next = () => {
        if (active >= limit || pending.length === 0) {
            return;
        }
        active++;
        const { fn, resolve, reject } = pending.shift();
        fn().then(resolve, reject).finally(() => {
            active--;
            next();
        });
    };
    const add = (fn) => new Promise((resolve, reject) => {
        pending.push({ fn, resolve, reject });
        next();
    });
    return {
        add,
        size: () => pending.length + active,
        pending: () => pending.length
    };
};

export const createCache = (opts = {}) => {
    const ttl = (opts.ttl ?? 60) * 1000;
    const store = new Map();
    const isExpired = (entry) => ttl > 0 && Date.now() - entry.at > ttl;
    return {
        get(key) {
            const entry = store.get(key);
            if (!entry) {
                return null;
            }
            if (isExpired(entry)) {
                store.delete(key);
                return null;
            }
            return entry.value;
        },
        has(key) {
            const entry = store.get(key);
            if (!entry) {
                return false;
            }
            if (isExpired(entry)) {
                store.delete(key);
                return false;
            }
            return true;
        },
        set(key, value) {
            store.set(key, { value, at: Date.now() });
            return value;
        },
        delete(key) {
            return store.delete(key);
        },
        clear() {
            store.clear();
        },
        flushAll() {
            store.clear();
        },
        get size() {
            return store.size;
        },
        keys() {
            return [...store.keys()];
        }
    };
};
