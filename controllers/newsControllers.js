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

  const data = {
    ...res.data,
    articles: (res.data.articles || []).map(article => ({ id: articleId(article), ...article })),
  };

  await cache.set(cacheKey, data);

  return data;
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
