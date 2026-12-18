require('dotenv').config();

module.exports = {
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'news-aggregator-access-secret',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'news-aggregator-refresh-secret',
    accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    refreshTokenCookieMaxAge: Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000,
    newsApiKey: process.env.NEWS_API_KEY,
    mongoUri: process.env.MONGODB_URI
        || process.env.mongoUri
        || 'mongodb://127.0.0.1:27017/news-aggregator',
};
