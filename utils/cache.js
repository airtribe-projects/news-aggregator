
const cache = new Map();

const setCache = (key, value, ttl = 300) => {
    cache.set(key, {
        value,
        expiresAt: Date.now() + ttl * 1000
    });
};

const getCache = (key) => {
    const item = cache.get(key);

    if (!item) return null;

    if (Date.now() > item.expiresAt) {
        cache.delete(key);
        return null;
    }

    return item.value;
};

const clearCache = (key) => {
    cache.delete(key);
};

module.exports = {
    setCache,
    getCache,
    clearCache
};
