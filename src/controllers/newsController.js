const { fetchNews, searchNews, NewsServiceError } = require('../services/newsService');
const articleStore = require('../models/articleStore');
const userStore = require('../models/userStore');

// Shared response shape for /news and /news/search.
function sendNews(res, extra, result, { page, pageSize }) {
    const { articles, totalResults, warning, cached, stale, fetchedAt } = result;
    const body = { ...extra, page, pageSize, totalResults, cached, news: articles };
    if (fetchedAt) body.fetchedAt = fetchedAt;
    if (stale) body.stale = true;
    if (warning) body.warning = warning;
    return res.status(200).json(body);
}

function handleNewsError(err, res, next) {
    if (err instanceof NewsServiceError) {
        return res.status(err.status).json({ error: err.message });
    }
    return next(err);
}

// GET /news?page=1&pageSize=20 — needs authenticate (req.user) and validateNewsQuery.
async function getNews(req, res, next) {
    const { page, pageSize } = req.validated;
    const preferences = req.user.preferences || [];
    try {
        const result = await fetchNews(preferences, { page, pageSize });
        return sendNews(res, { preferences }, result, { page, pageSize });
    } catch (err) {
        return handleNewsError(err, res, next);
    }
}

// GET /news/search/:keyword?page=1&pageSize=20 — needs validateSearchKeyword + validateNewsQuery.
async function search(req, res, next) {
    const { keyword, page, pageSize } = req.validated;
    try {
        const result = await searchNews(keyword, { page, pageSize });
        return sendNews(res, { keyword }, result, { page, pageSize });
    } catch (err) {
        return handleNewsError(err, res, next);
    }
}

// Finds an article by id: in the shared registry, or in one of the user's own lists.
function findArticle(user, id) {
    const fromLists = user.readArticles.get(id) || user.favoriteArticles.get(id);
    return articleStore.findById(id) || (fromLists && fromLists.article);
}

const LIST_LABELS = { read: 'read', favorite: 'favorites' };

// POST /news/:id/read and POST /news/:id/favorite
function markArticle(list) {
    return (req, res) => {
        const article = findArticle(req.user, req.validated.id);
        if (!article) {
            return res.status(404).json({
                error: 'Article not found. Use an id from a recent GET /news or /news/search response.',
            });
        }
        const added = userStore.addToList(req.user, list, article);
        return res.status(added ? 201 : 200).json({
            message: added ? `Article added to ${LIST_LABELS[list]}` : `Article is already in ${LIST_LABELS[list]}`,
            article,
        });
    };
}

// DELETE /news/:id/read and DELETE /news/:id/favorite
function unmarkArticle(list) {
    return (req, res) => {
        const removed = userStore.removeFromList(req.user, list, req.validated.id);
        if (!removed) {
            return res.status(404).json({ error: `Article is not in ${LIST_LABELS[list]}` });
        }
        return res.status(200).json({ message: `Article removed from ${LIST_LABELS[list]}` });
    };
}

// GET /news/read and GET /news/favorites
function listArticles(list, timestampField) {
    return (req, res) => {
        const entries = userStore.getList(req.user, list);
        const articles = entries.map(({ article, at }) => ({ ...article, [timestampField]: at }));
        return res.status(200).json({ count: articles.length, articles });
    };
}

module.exports = {
    getNews,
    search,
    markRead: markArticle('read'),
    markFavorite: markArticle('favorite'),
    unmarkRead: unmarkArticle('read'),
    unmarkFavorite: unmarkArticle('favorite'),
    getRead: listArticles('read', 'readAt'),
    getFavorites: listArticles('favorite', 'favoritedAt'),
};
