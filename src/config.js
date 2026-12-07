require('dotenv').config({ quiet: true });

function intFromEnv(name, fallback) {
    const value = Number.parseInt(process.env[name], 10);
    return Number.isNaN(value) ? fallback : value;
}

const MINUTE = 60 * 1000;

module.exports = {
    // Set JWT_SECRET in the environment for anything beyond local development.
    JWT_SECRET: process.env.JWT_SECRET || 'dev-only-secret-change-me',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1h',
    BCRYPT_SALT_ROUNDS: 10,

    NEWS_API_KEY: process.env.NEWS_API_KEY || '',
    NEWS_API_BASE_URL: process.env.NEWS_API_BASE_URL || 'https://newsapi.org/v2',
    NEWS_LANGUAGE: process.env.NEWS_LANGUAGE || 'en',
    NEWS_API_TIMEOUT_MS: 8000,

    // How long fetched news counts as fresh before NewsAPI is asked again.
    NEWS_CACHE_TTL_MS: intFromEnv('NEWS_CACHE_TTL_MS', 10 * MINUTE),
    // Background refresh: how often, which entries (read within this window), and how many per run.
    // Defaults cap refreshes at 3/hour = 72/day, inside NewsAPI's free plan (100 requests/day,
    // shared with user requests). 0 disables it.
    NEWS_REFRESH_INTERVAL_MS: intFromEnv('NEWS_REFRESH_INTERVAL_MS', 60 * MINUTE),
    NEWS_REFRESH_ACTIVE_WITHIN_MS: intFromEnv('NEWS_REFRESH_ACTIVE_WITHIN_MS', 120 * MINUTE),
    NEWS_REFRESH_MAX_ENTRIES: intFromEnv('NEWS_REFRESH_MAX_ENTRIES', 3),
};
