
const axios = require('axios');
const users = require('../data/users');
const newsCache = require('../data/news');

const getNews = async (req, res) => {
    try {
        // Find logged-in user
        const user = users.find(
            user => user.id === req.user.id
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        // Get user preferences
        const preferences = user.preferences;

        if (!preferences || preferences.length === 0) {
            return res.status(200).json({
                news: []
            });
        }

        // Create cache key
        const cacheKey = preferences
            .map(item => item.toLowerCase())
            .sort()
            .join(',');

        // Check cache
        const cachedData = newsCache[cacheKey];

        if (
            cachedData &&
            Date.now() - cachedData.timestamp < 5 * 60 * 1000
        ) {
            return res.status(200).json({
                news: cachedData.news
            });
        }

        // Check API key
        const apiKey = process.env.NEWS_API_KEY;

        if (!apiKey) {
            return res.status(200).json({
                news: []
            });
        }

        // Search news based on preferences
        const query = preferences.join(' OR ');

        const response = await axios.get(
            'https://newsapi.org/v2/everything',
            {
                params: {
                    q: query,
                    language: 'en',
                    sortBy: 'publishedAt',
                    pageSize: 20,
                    apiKey: apiKey
                }
            }
        );

        const articles = response.data.articles || [];

        // Save news in cache
        newsCache[cacheKey] = {
            news: articles,
            timestamp: Date.now()
        };

        return res.status(200).json({
            news: articles
        });

    } catch (error) {
        console.error('News API error:', error.message);

        return res.status(502).json({
            message: 'Unable to fetch news'
        });
    }
};

module.exports = {
    getNews
};
