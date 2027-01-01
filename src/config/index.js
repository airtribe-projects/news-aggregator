require('dotenv').config();

module.exports = {
    port: Number(process.env.PORT) || 3000,
    jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
    bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
    gnewsApiKey: process.env.GNEWS_API_KEY || '',
    newsCacheTtlMs: (Number(process.env.NEWS_CACHE_TTL_SECONDS) || 600) * 1000,
};
