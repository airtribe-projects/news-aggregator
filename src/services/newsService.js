const axios = require('axios');
const TtlCache = require('./cache');
const articleStore = require('../models/articleStore');
const {
    NEWS_API_KEY,
    NEWS_API_BASE_URL,
    NEWS_LANGUAGE,
    NEWS_API_TIMEOUT_MS,
    NEWS_CACHE_TTL_MS,
} = require('../config');

// Error carrying the HTTP status our API should respond with.
class NewsServiceError extends Error {
    constructor(status, message) {
        super(message);
        this.name = 'NewsServiceError';
        this.status = status;
    }
}

const client = axios.create({
    baseURL: NEWS_API_BASE_URL,
    timeout: NEWS_API_TIMEOUT_MS,
});

const cache = new TtlCache({ ttlMs: NEWS_CACHE_TTL_MS, maxEntries: 200 });

const MISSING_KEY_WARNING =
    'NEWS_API_KEY is not set, so no articles were fetched. Add it to .env to get real news.';

if (!NEWS_API_KEY) {
    console.warn(`[news] ${MISSING_KEY_WARNING}`);
}

function toArticle(a) {
    return {
        id: articleStore.articleId(a.url),
        title: a.title,
        description: a.description,
        url: a.url,
        imageUrl: a.urlToImage,
        source: a.source && a.source.name,
        author: a.author,
        publishedAt: a.publishedAt,
    };
}

// Turns an axios failure into a NewsServiceError. Never logs the request config,
// because it contains the API key header.
function translateError(err) {
    if (err.response) {
        const { status, data } = err.response;
        const code = data && data.code;
        console.error(`NewsAPI error ${status}: ${code || ''} ${(data && data.message) || ''}`);

        if (status === 401) {
            return new NewsServiceError(502, 'News provider rejected our API key');
        }
        if (status === 429) {
            return new NewsServiceError(503, 'News provider rate limit reached, try again later');
        }
        if (status === 400) {
            return new NewsServiceError(502, 'News provider rejected the request');
        }
        return new NewsServiceError(502, 'News provider returned an error');
    }
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') {
        console.error('NewsAPI request timed out');
        return new NewsServiceError(504, 'News provider timed out');
    }
    console.error(`NewsAPI request failed: ${err.code || err.message}`);
    return new NewsServiceError(502, 'Could not reach news provider');
}

// One uncached NewsAPI call. Articles without a URL are dropped (they can't get an id).
async function callNewsApi(path, params) {
    let response;
    try {
        response = await client.get(path, { headers: { 'X-Api-Key': NEWS_API_KEY }, params });
    } catch (err) {
        throw translateError(err);
    }

    const data = response.data || {};
    if (data.status !== 'ok' || !Array.isArray(data.articles)) {
        throw new NewsServiceError(502, 'Unexpected response from news provider');
    }
    return {
        totalResults: data.totalResults,
        articles: data.articles.filter((a) => a && a.url).map(toArticle),
    };
}

function cacheKey(path, params) {
    const sorted = Object.keys(params).sort().map((k) => [k, params[k]]);
    return `${path}?${new URLSearchParams(sorted)}`;
}

// Cached NewsAPI call. The result says whether it came from the cache.
async function cachedRequest(path, params) {
    if (!NEWS_API_KEY) {
        return { totalResults: 0, articles: [], warning: MISSING_KEY_WARNING, cached: false };
    }

    const key = cacheKey(path, params);
    const { value, cached, stale, storedAt } = await cache.getOrLoad(
        key,
        () => callNewsApi(path, params),
        { path, params },
    );

    // Keep the article registry in step with what users are being shown.
    value.articles.forEach(articleStore.save);

    const result = { ...value, cached, fetchedAt: new Date(storedAt).toISOString() };
    if (stale) {
        result.stale = true;
        result.warning = 'News provider is unavailable; showing previously fetched articles.';
    }
    return result;
}

// Quote a term so multi-word topics ("machine learning") match as phrases.
function quote(term) {
    return `"${term.replace(/"/g, '')}"`;
}

/**
 * Articles matching any of the given preferences, newest first.
 * With no preferences, general top headlines.
 */
async function fetchNews(preferences, { page = 1, pageSize = 20 } = {}) {
    if (preferences.length > 0) {
        const q = [...preferences].sort().map(quote).join(' OR ');
        return cachedRequest('/everything', {
            q, language: NEWS_LANGUAGE, sortBy: 'publishedAt', page, pageSize,
        });
    }
    return cachedRequest('/top-headlines', {
        category: 'general', language: NEWS_LANGUAGE, page, pageSize,
    });
}

// Articles matching a keyword or phrase, most relevant first.
async function searchNews(keyword, { page = 1, pageSize = 20 } = {}) {
    return cachedRequest('/everything', {
        q: quote(keyword), language: NEWS_LANGUAGE, sortBy: 'relevancy', page, pageSize,
    });
}

/**
 * Re-fetches the cache entries read within `activeWithinMs`, at most `maxEntries`
 * of them, one after another (to go easy on the API's rate limit).
 * A failed refresh keeps the old entry. Returns { refreshed, failed }.
 */
async function refreshCache({ activeWithinMs, maxEntries }) {
    if (!NEWS_API_KEY) return { refreshed: 0, failed: 0 };

    const active = (await cache.recentlyUsed(activeWithinMs)).slice(0, maxEntries);
    let refreshed = 0;
    let failed = 0;
    for (const { key, meta } of active) {
        try {
            const value = await cache.load(key, () => callNewsApi(meta.path, meta.params), meta);
            value.articles.forEach(articleStore.save);
            refreshed += 1;
        } catch (err) {
            failed += 1; // already logged by translateError; stale entry stays usable
        }
    }
    return { refreshed, failed };
}

module.exports = { fetchNews, searchNews, refreshCache, NewsServiceError, cache };
