module.exports = {};
module.exports = {
    jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'news-aggregator-access-secret',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'news-aggregator-refresh-secret',
    accessTokenExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    refreshTokenExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    refreshTokenCookieMaxAge: Number(process.env.JWT_REFRESH_COOKIE_MAX_AGE_MS) || 7 * 24 * 60 * 60 * 1000,
};
