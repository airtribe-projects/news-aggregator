const DEFAULT_TTL_MS = Number(process.env.NEWS_CACHE_TTL_MS) || 15 * 60 * 1000;
const MAX_ENTRIES = Number(process.env.NEWS_CACHE_MAX_ENTRIES) || 500;

const store = new Map();

exports.get = async (key) => {
  const entry = store.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }

  return entry.value;
};

exports.set = async (key, value, ttlMs = DEFAULT_TTL_MS) => {
  if (store.size >= MAX_ENTRIES && !store.has(key)) {
    store.delete(store.keys().next().value);
  }

  store.set(key, { value, expiresAt: Date.now() + ttlMs });
};

exports.del = async (key) => {
  store.delete(key);
};

exports.clear = async () => {
  store.clear();
};
