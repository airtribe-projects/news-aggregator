const { createHash } = require('crypto');
const axios = require('axios');
const env = require('../config/env');
const cache = require('../config/cache');
const {
    allowedLanguages,
    providerCategoryByPreference,
} = require('../config/news-preferences');
const AppError = require('../utils/AppError');
const articleRepository = require('../repositories/article.repository');

const allowedSortOptions = new Set(['relevancy', 'popularity', 'publishedAt']);
const articleCollections = {
    read: 'read',
    favourites: 'favourites',
};
const maxQueriesPerRefresh = 5;
const cacheRefreshIntervalMs = 4 * 60 * 1000;
const maxSourcesPerRequest = 20;

const getYesterday = () => new Date(Date.now() - 86400000).toISOString().slice(0, 10);

const normalizeArticleUrl = (value) => {
    if (typeof value !== 'string') {
        throw new AppError('Article URL is required', 400);
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(value);
    } catch (error) {
        throw new AppError('Article URL must be a valid HTTP or HTTPS URL', 400);
    }

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        throw new AppError('Article URL must be a valid HTTP or HTTPS URL', 400);
    }
    return parsedUrl.href;
};

const getArticleId = (url) => createHash('sha256')
    .update(normalizeArticleUrl(url))
    .digest('hex');

const requestNewsApi = async (endpoint, params) => {
    let response;
    try {
        response = await axios.get(
            `https://newsapi.org/v2/${endpoint}?${params}`,
            {
                headers: {
                    'X-Api-Key': env.newsApiKey,
                    'User-Agent': 'news-aggregator-api/1.0',
                },
                timeout: 15000,
            }
        );
    } catch (error) {
        if (!axios.isAxiosError(error)) throw error;

        const providerMessage = error.response
            && error.response.data
            && error.response.data.message;
        throw new AppError(
            typeof providerMessage === 'string' && providerMessage
                ? providerMessage
                : 'News provider request failed',
            502
        );
    }

    const result = response.data;
    if (!result || result.status !== 'ok') {
        const providerMessage = result && result.message;
        throw new AppError(
            typeof providerMessage === 'string' && providerMessage
                ? providerMessage
                : 'News provider request failed',
            502
        );
    }
    return result;
};

const fetchSourceIds = async (preferences, language) => {
    const categories = Array.from(new Set(preferences.map((preference) => {
        const category = providerCategoryByPreference[preference];
        if (!category) {
            throw new AppError(`Unsupported news preference "${preference}"`, 400);
        }
        return category;
    })));
    const categoriesToFetch = categories.length ? categories : [undefined];

    const sourceGroups = await Promise.all(categoriesToFetch.map(async (category) => {
        const params = new URLSearchParams();
        if (category) params.set('category', category);
        if (language) params.set('language', language);

        const result = await requestNewsApi('top-headlines/sources', params);
        if (!Array.isArray(result.sources)) {
            throw new AppError('News provider returned an invalid source response', 502);
        }
        return result.sources
            .map((source) => source && source.id)
            .filter((id) => typeof id === 'string' && id);
    }));

    const sourceIds = new Set();
    for (let index = 0; sourceIds.size < maxSourcesPerRequest; index += 1) {
        let foundSourceAtIndex = false;
        for (const sourceGroup of sourceGroups) {
            if (sourceGroup[index]) {
                sourceIds.add(sourceGroup[index]);
                foundSourceAtIndex = true;
                if (sourceIds.size === maxSourcesPerRequest) break;
            }
        }
        if (!foundSourceAtIndex) break;
    }

    return Array.from(sourceIds).sort();
};

const fetchNews = async ({ q, preferences = [], language, from, sortBy }) => {
    const params = new URLSearchParams({ from, sortBy });
    if (language) params.set('language', language);

    if (typeof q !== 'undefined') {
        params.set('q', q);
    } else {
        const sourceIds = await fetchSourceIds(preferences, language);
        if (!sourceIds.length) {
            return { status: 'ok', totalResults: 0, news: [] };
        }
        params.set('sources', sourceIds.join(','));
    }

    const result = await requestNewsApi('everything', params);

    if (!Array.isArray(result.articles)) {
        throw new AppError('News provider returned an invalid response', 502);
    }

    let news;
    try {
        news = result.articles.map((article) => ({
            ...article,
            id: getArticleId(article && article.url),
        }));
    } catch (error) {
        if (error instanceof AppError) {
            throw new AppError('News provider returned an article with an invalid URL', 502);
        }
        throw error;
    }

    return {
        status: result.status,
        totalResults: result.totalResults,
        news,
    };
};

const getNews = async ({
    q,
    preferences = [],
    language,
    from = getYesterday(),
    sortBy = 'popularity',
} = {}) => {
    if (!env.newsApiKey) {
        throw new AppError('News API key is not configured. Set NEWS_API_KEY in your environment.', 500);
    }

    if (!Array.isArray(preferences)) {
        throw new AppError('Preferences must be an array', 400);
    }
    const normalizedPreferences = Array.from(new Set(preferences.map((preference) => {
        if (typeof preference !== 'string' || !providerCategoryByPreference[preference]) {
            throw new AppError(`Unsupported news preference "${preference}"`, 400);
        }
        return preference;
    }))).sort();

    const normalizedLanguage = typeof language === 'string'
        ? language.trim().toLowerCase()
        : language;
    if (
        normalizedLanguage !== undefined
        && normalizedLanguage !== null
        && !allowedLanguages.has(normalizedLanguage)
    ) {
        throw new AppError('Language must be a supported NewsAPI language code', 400);
    }

    let searchQuery = q;
    if (typeof q !== 'undefined') {
        if (typeof q !== 'string' || !q.trim()) {
            throw new AppError('The q parameter must be a non-empty search query', 400);
        }
        searchQuery = q.trim();
        if (searchQuery.length > 500) {
            throw new AppError('The q parameter must not exceed 500 characters', 400);
        }
    } else if (!normalizedPreferences.length && !normalizedLanguage) {
        searchQuery = 'news';
    }

    if (
        typeof from !== 'string'
        || !/^\d{4}-\d{2}-\d{2}$/.test(from)
        || Number.isNaN(Date.parse(`${from}T00:00:00Z`))
        || new Date(`${from}T00:00:00Z`).toISOString().slice(0, 10) !== from
    ) {
        throw new AppError('The from parameter must be a valid date in YYYY-MM-DD format', 400);
    }

    if (!allowedSortOptions.has(sortBy)) {
        throw new AppError('sortBy must be relevancy, popularity, or publishedAt', 400);
    }

    const query = {
        ...(typeof searchQuery === 'undefined' ? {} : { q: searchQuery }),
        preferences: normalizedPreferences,
        language: normalizedLanguage || null,
        from,
        sortBy,
    };
    const cacheKey = JSON.stringify(query);
    const cachedNews = await cache.get(cacheKey);
    if (cachedNews) return cachedNews;

    const newsResponse = await fetchNews(query);
    await cache.set(cacheKey, newsResponse);
    return newsResponse;
};

const normalizeArticle = (article) => {
    if (!article || typeof article !== 'object' || Array.isArray(article)) {
        throw new AppError('Article must be an object', 400);
    }
    if (typeof article.title !== 'string' || !article.title.trim()) {
        throw new AppError('Article title is required', 400);
    }

    const normalized = {
        url: normalizeArticleUrl(article.url),
        title: article.title.trim(),
    };
    for (const field of ['author', 'description', 'urlToImage', 'publishedAt', 'content']) {
        if (typeof article[field] === 'string' || article[field] === null) {
            normalized[field] = article[field];
        }
    }
    if (article.source && typeof article.source === 'object' && !Array.isArray(article.source)) {
        normalized.source = {
            id: typeof article.source.id === 'string' ? article.source.id : null,
            name: typeof article.source.name === 'string' ? article.source.name : '',
        };
    }
    return normalized;
};

const saveArticle = async (userId, collection, article) => (
    articleRepository.mark(userId, collection, normalizeArticle(article))
);

const findCachedArticle = async (id) => {
    const cachedResults = await cache.values();
    for (const result of cachedResults) {
        const article = result.news.find((item) => item.id === id);
        if (article) return article;
    }
    return null;
};

const saveArticleById = async (userId, collection, id, article) => {
    if (typeof id !== 'string' || !/^[a-f0-9]{64}$/i.test(id)) {
        throw new AppError('Article id is invalid', 400);
    }

    const articleToSave = article || await findCachedArticle(id);
    if (!articleToSave) {
        throw new AppError('Article was not found in the news cache', 404);
    }

    const normalizedArticle = normalizeArticle(articleToSave);
    if (getArticleId(normalizedArticle.url) !== id.toLowerCase()) {
        throw new AppError('Article id does not match the article URL', 400);
    }
    return articleRepository.mark(userId, collection, normalizedArticle);
};

let cacheRefreshTimer;
const refreshCachedNews = async () => {
    if (!env.newsApiKey) return;

    const keys = await cache.getRefreshCandidates(maxQueriesPerRefresh);
    for (const key of keys) {
        const query = JSON.parse(key);
        try {
            const refreshedNews = await fetchNews(query);
            await cache.set(key, refreshedNews);
        } catch (error) {
            console.error('Failed to refresh cached news:', error.message);
        }
    }
};

const startPeriodicCacheRefresh = () => {
    if (cacheRefreshTimer) return cacheRefreshTimer;

    cacheRefreshTimer = setInterval(() => {
        refreshCachedNews().catch((error) => {
            console.error('Failed to refresh cached news:', error.message);
        });
    }, cacheRefreshIntervalMs);
    cacheRefreshTimer.unref();
    return cacheRefreshTimer;
};

module.exports = {
    getNews,
    refreshCachedNews,
    startPeriodicCacheRefresh,
    markArticleAsRead: (userId, article) => saveArticle(userId, articleCollections.read, article),
    markArticleAsFavourite: (userId, article) => saveArticle(userId, articleCollections.favourites, article),
    markArticleAsReadById: (userId, id, article) => (
        saveArticleById(userId, articleCollections.read, id, article)
    ),
    markArticleAsFavouriteById: (userId, id, article) => (
        saveArticleById(userId, articleCollections.favourites, id, article)
    ),
    getReadArticles: (userId) => articleRepository.list(userId, articleCollections.read),
    getFavouriteArticles: (userId) => articleRepository.list(userId, articleCollections.favourites),
    removeReadArticle: (userId, url) => (
        articleRepository.remove(userId, articleCollections.read, normalizeArticleUrl(url))
    ),
    removeFavouriteArticle: (userId, url) => (
        articleRepository.remove(userId, articleCollections.favourites, normalizeArticleUrl(url))
    ),
};
