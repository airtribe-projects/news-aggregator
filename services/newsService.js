const axios = require('axios');

const cache = new Map();

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const fetchNews = async (preferences) => {
    try {
        // Create a unique cache key for user preferences
        const cacheKey = preferences
            .map(item => item.trim().toLowerCase())
            .sort()
            .join('|');

        // Check whether news already exists in cache
        const cachedData = cache.get(cacheKey);

        if (cachedData && Date.now() < cachedData.expiresAt) {
            return cachedData.data;
        }

        // Prepare search query
        const query = preferences
            .map(item => `"${item.trim().replace(/"/g, '')}"`)
            .join(' OR ');

        const apiKey = process.env.GNEWS_API_KEY;

        if (!apiKey) {
            throw new Error('GNews API key is missing');
        }

        // Make API request using Axios
        const response = await axios.get(
            'https://gnews.io/api/v4/search',
            {
                params: {
                    q: query,
                    lang: 'en',
                    country: 'in',
                    max: 10
                },
                headers: {
                    'X-Api-Key': apiKey
                },
                timeout: 10000
            }
        );

        const data = response.data;

        // Store response in cache
        cache.set(cacheKey, {
            data: data,
            expiresAt: Date.now() + CACHE_DURATION
        });

        return data;

    } catch (error) {
        console.error('GNews API Error:', error.message);

        if (error.response) {
            throw new Error(
                `GNews API Error (${error.response.status}): ${JSON.stringify(error.response.data)}`
            );
        }

        throw error;
    }
};

module.exports = { fetchNews };
