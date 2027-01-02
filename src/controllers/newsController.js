const newsService = require('../services/newsService');
const HttpError = require('../utils/HttpError');

async function getNews(req, res) {
    const result = await newsService.searchNews(req.user.preferences);
    res.status(200).json({
        preferences: req.user.preferences,
        cached: result.cached,
        ...(result.warning && { warning: result.warning }),
        news: result.articles,
    });
}

async function searchNews(req, res) {
    const keyword = (req.params.keyword || '').trim();
    if (!keyword) throw new HttpError(400, 'keyword is required');
    const result = await newsService.searchNews([keyword]);
    res.status(200).json({
        keyword,
        cached: result.cached,
        ...(result.warning && { warning: result.warning }),
        news: result.articles,
    });
}

function findArticleOr404(id) {
    const article = newsService.getArticle(id);
    if (!article) throw new HttpError(404, 'Article not found; fetch it via GET /news first');
    return article;
}

function markRead(req, res) {
    const article = findArticleOr404(req.params.id);
    req.user.readArticles.set(article.id, article);
    res.status(200).json({ message: 'Article marked as read', article });
}

function markFavorite(req, res) {
    const article = findArticleOr404(req.params.id);
    req.user.favoriteArticles.set(article.id, article);
    res.status(200).json({ message: 'Article added to favorites', article });
}

function getRead(req, res) {
    res.status(200).json({ news: [...req.user.readArticles.values()] });
}

function getFavorites(req, res) {
    res.status(200).json({ news: [...req.user.favoriteArticles.values()] });
}

module.exports = { getNews, searchNews, markRead, markFavorite, getRead, getFavorites };
