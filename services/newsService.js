
const { getCache, setCache } = require('../utils/cache');

const fetchNews = async (preferences) => {
    const categories = preferences.length
        ? preferences
        : ['technology'];

    const cacheKey = `news:${categories.slice().sort().join(',')}`;

    const cachedNews = getCache(cacheKey);

    if (cachedNews) {
        return cachedNews;
    }

    if (!process.env.NEWS_API_KEY) {
        const error = new Error('News API key is missing');
        error.name = 'NewsAPIError';
        error.statusCode = 503;
        throw error;
    }

    try {
        const url = new URL(process.env.NEWS_API_URL);

        url.searchParams.set('q', categories.join(' OR '));
        url.searchParams.set('sortBy', 'publishedAt');
        url.searchParams.set('language', 'en');
        url.searchParams.set('pageSize', '20');
        url.searchParams.set('apiKey', process.env.NEWS_API_KEY);

        const response = await fetch(url, {
            signal: AbortSignal.timeout(10000)
        });

        if (!response.ok) {
            const error = new Error('External news provider failed');
            error.name = 'NewsAPIError';
            error.statusCode = 502;
            throw error;
        }

        const data = await response.json();

        if (data.status !== 'ok') {
            const error = new Error(data.message || 'News API error');
            error.name = 'NewsAPIError';
            error.statusCode = 502;
            throw error;
        }

        const news = (data.articles || []).map(article => ({
            title: article.title,
            description: article.description,
            content: article.content,
            url: article.url,
            imageUrl: article.urlToImage,
            source: article.source?.name,
            author: article.author,
            publishedAt: article.publishedAt
        }));

        setCache(
            cacheKey,
            news,
            Number(process.env.CACHE_TTL) || 300
        );

        return news;

    } catch (error) {
        if (error.name === 'NewsAPIError') {
            throw error;
        }

        const apiError = new Error('Unable to connect to news provider');
        apiError.name = 'NewsAPIError';
        apiError.statusCode = 502;

        throw apiError;
    }
};

module.exports = { fetchNews };
