const { fetchNews, findArticleById, searchNews } = require('../services/newsService');

const handleUpstream = (err, res, next) => {
  if (err.response) {
    return res.status(502).json({
      error: 'News provider error',
      details: err.response.data?.errors || err.response.data?.message || err.message,
    });
  }
  next(err);
};

const getNews = async (req, res, next) => {
  try {
    const { articles, cached } = await fetchNews(req.user.preferences);
    res.json({ cached, count: articles.length, news: articles });
  } catch (err) {
    handleUpstream(err, res, next);
  }
};

const markRead = (req, res) => {
  const { id } = req.params;
  const article = findArticleById(id);

  if (!article) {
    return res.status(404).json({ error: 'Article not found. Fetch /news first.' });
  }
  if (!req.user.read.some((a) => a.id === id)) {
    req.user.read.push(article);
  }
  res.json({ message: 'Marked as read', id });
};

const markFavorite = (req, res) => {
  const { id } = req.params;
  const article = findArticleById(id);

  if (!article) {
    return res.status(404).json({ error: 'Article not found. Fetch /news first.' });
  }
  if (!req.user.favorites.some((a) => a.id === id)) {
    req.user.favorites.push(article);
  }
  res.json({ message: 'Marked as favorite', id });
};

const getRead = (req, res) => {
  res.json({ count: req.user.read.length, articles: req.user.read });
};

const getFavorites = (req, res) => {
  res.json({ count: req.user.favorites.length, articles: req.user.favorites });
};

const search = async (req, res, next) => {
  try {
    const keyword = req.params.keyword.trim();
    if (!keyword) {
      return res.status(400).json({ error: 'Search keyword is required' });
    }
    const { articles, cached } = await searchNews(keyword, 'en');
    res.json({ cached, count: articles.length, articles });
  } catch (err) {
    handleUpstream(err, res, next);
  }
};

module.exports = { getNews, markRead, markFavorite, getRead, getFavorites, search };