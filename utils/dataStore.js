// In-memory data store for users
const users = [];

// Cache for news articles
const newsCache = {
    data: null,
    timestamp: null,
    ttl: 5 * 60 * 1000 // 5 minutes cache TTL
};

module.exports = {
    users,
    newsCache
};
