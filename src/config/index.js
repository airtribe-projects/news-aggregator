require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set when NODE_ENV=production');
}

module.exports = {
    port: Number(process.env.PORT) || 3000,
    // The fallback is only reachable outside production (see check above).
    jwtSecret: process.env.JWT_SECRET || 'dev-only-secret-change-me',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
    bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
    gnewsApiKey: process.env.GNEWS_API_KEY || '',
    newsCacheTtlMs: (Number(process.env.NEWS_CACHE_TTL_SECONDS) || 600) * 1000,
};
