const axios = require('axios');
const crypto = require('crypto');
const cache = require('../utils/cache');
const usersModel = require('../models/usersModel');

// Stable id derived from the article URL, so the same article keeps the same id
// across requests and cache refreshes.
const articleId = (article) => {
  const source = article.url || `${article.title}|${article.publishedAt}`;
  return crypto.createHash('sha256').update(source).digest('hex').slice(0, 24);
};

// Feeds requested recently, so the background refresher knows what to keep fresh.
// cacheKey -> { preferences, lastRequestedAt }
const activeFeeds = new Map();
const FEED_IDLE_MS = Number(process.env.NEWS_FEED_IDLE_MS) || 60 * 60 * 1000;

const feedCacheKey = (preferences) =>
  `news:${[...preferences].map(p => p.toLowerCase()).sort().join('|')}`;

// Fetches the feed from NewsAPI and stores it in the cache.
const fetchNews = async (preferences) => {
  const preferences_str = preferences.join(' OR ');

  const url = `https://newsapi.org/v2/everything`;

  const res = await axios({
    url,
    headers : {
      'Authorization' : process.env.NEWS_API_KEY
    },
    params : {
      q : preferences_str
    }
  })

  const data = {
    ...res.data,
    articles: (res.data.articles || []).map(article => ({ id: articleId(article), ...article })),
  };

  await cache.set(feedCacheKey(preferences), data);

  return data;
}

exports.getNews = async (preferences) => {
  const cacheKey = feedCacheKey(preferences);

  activeFeeds.set(cacheKey, { preferences: [...preferences], lastRequestedAt: Date.now() });

  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  return fetchNews(preferences);
}

// Re-fetches every feed requested within FEED_IDLE_MS and drops the rest.
// One failing feed does not stop the others.
exports.refreshActiveFeeds = async () => {
  const now = Date.now();
  let refreshed = 0;
  let failed = 0;

  for (const [cacheKey, feed] of activeFeeds) {
    if (now - feed.lastRequestedAt > FEED_IDLE_MS) {
      activeFeeds.delete(cacheKey);
      continue;
    }

    try {
      await fetchNews(feed.preferences);
      refreshed++;
    } catch (error) {
      failed++;
      console.error(`News refresh failed for ${cacheKey}: ${error.message}`);
    }
  }

  return { refreshed, failed };
}

exports.performAction = async (userId, action, articleId) => {
  const user = await usersModel.findById(userId);
  
  const field = { read: 'read_articles', favorite: 'favorite_articles' }[action];

  if(!field){
    return { error: true, message: `Invalid action - ${action}` };
  }

  if(user[field].includes(articleId)){
    return { error: true, message: `Article already marked as ${action}` };
  }
  
  await usersModel.findByIdAndUpdate(userId, { $addToSet: { [field]: articleId } });
  
  return {
    message: `Article marked as ${action} successfully`
  };
}

const getArticlesByIds = async (user, ids) => {
  if (!ids.length) return [];

  const { articles = [] } = await exports.getNews(user.preferences);
  const wanted = new Set(ids);

  return articles.filter(article => wanted.has(article.id));
}

exports.getSavedArticles = (user, list) => {

  const field = { read: 'read_articles', favorites: 'favorite_articles' }[list];

  if(!field){
    return { error: true, message: `Invalid list - ${list}` };
  }
  
  return getArticlesByIds(user, user[field]);
}
