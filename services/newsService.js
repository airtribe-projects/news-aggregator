const cache = new Map();
const CACHE_DURATION = 5 * 60 * 1000;

const fetchNews = async (preferences) => {

    // Create a unique cache key for user preferences
    const cacheKey = preferences
        .map(item => item.trim().toLowerCase())
        .sort()
        .join('|');

    // Check whether news already exists in cache
    const cachedData = cache.get(cacheKey);

    if (cachedData && Date.now() < cachedData.expiresAt) {
        console.log('Returning news from cache');
        return cachedData.data;
    }

    // Convert user preferences into a GNews search query
    const query = preferences
        .map(item => `"${item.trim().replace(/"/g, '')}"`)
        .join(' OR ');

    // Get API key from .env
    const apiKey = process.env.GNEWS_API_KEY;

    if (!apiKey) {
        throw new Error('GNews API key is missing');
    }

    // Create GNews API URL
    const url = new URL('https://gnews.io/api/v4/search');

    url.searchParams.append('q', query);
    url.searchParams.append('lang', 'en');
    url.searchParams.append('country', 'in');
    url.searchParams.append('max', '10');

    // Send API request using Fetch
    const response = await fetch(url, {
        method: 'GET',
        headers: {
            'X-Api-Key': apiKey
        },
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        const errorData = await response.text();

        throw new Error(
            `GNews API Error (${response.status}): ${errorData}`
        );
    }

    const data = await response.json();

    // Store response in cache
    cache.set(cacheKey, {
        data: data,
        expiresAt: Date.now() + CACHE_DURATION
    });

    return data;
}

module.exports = {
    fetchNews
};