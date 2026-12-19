const axios = require('axios');
const crypto = require('crypto');
const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes
const GNEWS = 'https://gnews.io/api/v4';

const makeId = (url) =>
  crypto.createHash('md5').update(url).digest('hex').slice(0, 12);

const addIds = (articles) => articles.map((a) => ({ ...a, id: makeId(a.url) }));

const fetchNews = async (preferences) => {
  const key = `prefs:${[...preferences].sort().join(',')}`;

  const cached = cache.get(key);
  if (cached) return { articles: cached, cached: true };

  let response;
  if (preferences.length) {
    const q = preferences.map((p) => `"${p}"`).join(' OR ');
    response = await axios.get(`${GNEWS}/search`, {
      params: { q, lang: 'en', max: 10, apikey: process.env.NEWS_API_KEY },
      timeout: 8000,
    });
  } else {
    response = await axios.get(`${GNEWS}/top-headlines`, {
      params: { category: 'general', lang: 'en', max: 10, apikey: process.env.NEWS_API_KEY },
      timeout: 8000,
    });
  }

  const articles = addIds(response.data.articles);
  cache.set(key, articles);
  return { articles, cached: false };
};

const searchNews = async (keyword, language) => {
  const key = `search:${keyword.toLowerCase()}|${language}`;

  const cached = cache.get(key);
  if (cached) return { articles: cached, cached: true };

  const response = await axios.get(`${GNEWS}/search`, {
    params: { q: keyword, lang: language, max: 10, apikey: process.env.NEWS_API_KEY },
    timeout: 8000,
  });

  const articles = addIds(response.data.articles);
  cache.set(key, articles);
  return { articles, cached: false };
};

const findArticleById = (id) => {
  for (const key of cache.keys()) {
    const found = (cache.get(key) || []).find((a) => a.id === id);
    if (found) return found;
  }
  return null;
};

module.exports = { fetchNews, searchNews, findArticleById };