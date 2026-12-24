const newsCache = new Map();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes in milliseconds

const getCacheKey = (preferences) => {
  const prefList = Array.isArray(preferences) ? preferences : [];
  return prefList
    .map((pref) => pref.toLowerCase())
    .sort((a, b) => a.localeCompare(b))
    .join(",");
};

const getCachedNewsForPreferences = async (preferences) => {
  const cacheKey = getCacheKey(preferences);

  const { value, timestamp } = newsCache.get(cacheKey) ?? {};

  // If the cache is older than 10 minutes, consider it stale
  if (timestamp && Date.now() - timestamp < CACHE_TTL) {
    return value;
  }
};

const setCachedNewsForPreferences = async (preferences, news) => {
  const cacheKey = getCacheKey(preferences);

  newsCache.set(cacheKey, {
    value: news,
    timestamp: Date.now(),
  });
};

module.exports = {
  getCachedNewsForPreferences,
  setCachedNewsForPreferences,
};
