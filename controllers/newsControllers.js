const axios = require('axios');
const cache = require('../utils/cache');

exports.getNews = async (preferences) => {
  const cacheKey = `news:${[...preferences].map(p => p.toLowerCase()).sort().join('|')}`;

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const preferences_str = preferences.join(' OR ');

  const url = `https://newsapi.org/v2/everything?q=${preferences_str}`;

  const res = await axios({
    url,
    headers : {
      'Authorization' : process.env.NEWS_API_KEY
    }
  })

  await cache.set(cacheKey, res.data);

  return res.data
}
