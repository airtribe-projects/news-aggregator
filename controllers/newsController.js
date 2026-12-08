const axios = require('axios');
const { users, newsCache } = require('../utils/dataStore');

// News API configuration
// You can use any of these APIs: NewsAPI, GNews, NewsCatcher, etc.
// For this implementation, we'll use a flexible approach that works with environment variables
const NEWS_API_KEY = process.env.NEWS_API_KEY || '';
const NEWS_API_URL = process.env.NEWS_API_URL || 'https://newsapi.org/v2/everything';

const fetchNewsFromAPI = async (preferences) => {
    try {
        // If no API key is provided, return mock data for testing
        if (!NEWS_API_KEY) {
            console.log('No NEWS_API_KEY found, returning mock data');
            return generateMockNews(preferences);
        }

        // Build query based on user preferences
        const query = preferences && preferences.length > 0 
            ? preferences.join(' OR ') 
            : 'technology';

        const response = await axios.get(NEWS_API_URL, {
            params: {
                q: query,
                apiKey: NEWS_API_KEY,
                pageSize: 10,
                sortBy: 'publishedAt',
                language: 'en'
            },
            timeout: 5000
        });

        if (response.data && response.data.articles) {
            return response.data.articles.map(article => ({
                title: article.title,
                description: article.description,
                url: article.url,
                source: article.source?.name,
                publishedAt: article.publishedAt,
                author: article.author,
                urlToImage: article.urlToImage
            }));
        }

        return [];

    } catch (error) {
        console.error('Error fetching news from API:', error.message);
        // Return mock data as fallback
        return generateMockNews(preferences);
    }
};

const generateMockNews = (preferences) => {
    const topics = preferences && preferences.length > 0 ? preferences : ['general'];
    
    return topics.map((topic, index) => ({
        title: `Breaking: ${topic.charAt(0).toUpperCase() + topic.slice(1)} News Update ${index + 1}`,
        description: `This is a sample news article about ${topic}. In a production environment, this would be fetched from a real news API.`,
        url: `https://example.com/news/${topic}/${index + 1}`,
        source: 'Mock News Source',
        publishedAt: new Date().toISOString(),
        author: 'Mock Author',
        urlToImage: `https://via.placeholder.com/400x200?text=${topic}`
    }));
};

const getNews = async (req, res) => {
    try {
        const userId = req.user.id;
        
        // Find user
        const user = users.find(u => u.id === userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        const preferences = user.preferences || [];
        const currentTime = Date.now();

        // Check if cache is valid
        if (newsCache.data && newsCache.timestamp && 
            (currentTime - newsCache.timestamp) < newsCache.ttl) {
            console.log('Returning cached news');
            return res.status(200).json({ 
                news: newsCache.data,
                cached: true
            });
        }

        // Fetch fresh news
        console.log('Fetching fresh news from API');
        const news = await fetchNewsFromAPI(preferences);

        // Update cache
        newsCache.data = news;
        newsCache.timestamp = currentTime;

        res.status(200).json({ 
            news,
            cached: false
        });

    } catch (error) {
        console.error('Get news error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    getNews
};
