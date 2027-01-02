const crypto = require('crypto');
const config = require('../config');
const HttpError = require('../utils/HttpError');

const GNEWS_BASE_URL = 'https://gnews.io/api/v4';
const REQUEST_TIMEOUT_MS = 8000;

// Simple in-memory cache: key -> { expiresAt, articles }
const cache = new Map();

// Recently served articles, by id, so read/favorite can look them up.
// Bounded LRU: Map keeps insertion order, so the first key is the oldest.
// Articles a user has already marked live on the user, not here.
const ARTICLE_INDEX_MAX = 5000;
const articleIndex = new Map();

function rememberArticle(article) {
    articleIndex.delete(article.id);
    articleIndex.set(article.id, article);
    if (articleIndex.size > ARTICLE_INDEX_MAX) {
        articleIndex.delete(articleIndex.keys().next().value);
    }
}

function articleId(url) {
    return crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);
}

function normalizeArticle(raw) {
    const article = {
        id: articleId(raw.url),
        title: raw.title,
        description: raw.description,
        url: raw.url,
        image: raw.image || null,
        publishedAt: raw.publishedAt,
        source: raw.source ? raw.source.name : null,
    };
    rememberArticle(article);
    return article;
}

function buildQuery(keywords) {
    // GNews supports boolean OR; quote each keyword so multi-word ones stay together.
    return keywords.map((k) => `"${k.replace(/"/g, '')}"`).join(' OR ');
}

async function fetchFromGNews(query) {
    const url = new URL(`${GNEWS_BASE_URL}/search`);
    url.searchParams.set('q', query);
    url.searchParams.set('lang', 'en');
    url.searchParams.set('max', '10');
    url.searchParams.set('apikey', config.gnewsApiKey);

    let response;
    try {
        response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch (err) {
        throw new HttpError(502, 'Could not reach the news provider');
    }

    if (!response.ok) {
        const status = response.status === 429 ? 503 : 502;
        throw new HttpError(status, `News provider responded with status ${response.status}`);
    }

    let data;
    try {
        data = await response.json();
    } catch (err) {
        throw new HttpError(502, 'News provider returned an invalid response');
    }
    if (!data || !Array.isArray(data.articles)) {
        throw new HttpError(502, 'News provider returned an unexpected response');
    }
    return data.articles.filter((a) => a && a.url).map(normalizeArticle);
}

/**
 * Returns { articles, cached, warning? }.
 * Without an API key we return an empty list and a warning instead of failing,
 * so the API stays usable in development and tests.
 */
async function searchNews(keywords) {
    if (!keywords.length) {
        return { articles: [], cached: false, warning: 'No preferences set; add some via PUT /users/preferences' };
    }
    if (!config.gnewsApiKey) {
        return { articles: [], cached: false, warning: 'GNEWS_API_KEY is not configured; no news fetched' };
    }

    const query = buildQuery(keywords);
    const hit = cache.get(query);
    if (hit && hit.expiresAt > Date.now()) {
        return { articles: hit.articles, cached: true };
    }

    const articles = await fetchFromGNews(query);
    cache.set(query, { articles, expiresAt: Date.now() + config.newsCacheTtlMs });
    return { articles, cached: false };
}

function getArticle(id) {
    return articleIndex.get(id);
}

// Drop expired entries periodically so the cache cannot grow without bound.
setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of cache) {
        if (entry.expiresAt <= now) cache.delete(key);
    }
}, 60 * 1000).unref();

module.exports = { searchNews, getArticle };
