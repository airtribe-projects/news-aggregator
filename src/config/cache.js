const entries = new Map();
const defaultTtlMs = 5 * 60 * 1000;
const maxEntries = 100;

const get = async (key) => {
    const entry = entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
        entries.delete(key);
        return undefined;
    }

    entries.delete(key);
    entries.set(key, entry);
    return entry.value;
};

const set = async (key, value, ttlMs = defaultTtlMs) => {
    entries.delete(key);
    while (entries.size >= maxEntries) {
        entries.delete(entries.keys().next().value);
    }
    const now = Date.now();
    entries.set(key, {
        value,
        expiresAt: now + ttlMs,
        refreshedAt: now,
    });
};

const getRefreshCandidates = async (limit) => {
    const now = Date.now();
    for (const [key, entry] of entries) {
        if (entry.expiresAt <= now) entries.delete(key);
    }

    return Array.from(entries.entries())
        .sort((left, right) => left[1].refreshedAt - right[1].refreshedAt)
        .slice(0, limit)
        .map(([key]) => key);
};

const values = async () => {
    const now = Date.now();
    for (const [key, entry] of entries) {
        if (entry.expiresAt <= now) entries.delete(key);
    }
    return Array.from(entries.values(), (entry) => entry.value);
};

const clear = () => entries.clear();

module.exports = { get, set, getRefreshCandidates, values, clear };
