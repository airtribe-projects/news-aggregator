const newsService = require('../services/news.service');
const userRepository = require('../repositories/user.repository');

const getNews = async (req, res, next) => {
    try {
        const user = await userRepository.findById(req.user.sub);
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }
        const news = await newsService.getNews({
            q: req.query.q,
            preferences: user.preferences,
            language: user.language,
            from: req.query.from,
            sortBy: req.query.sortBy,
        });
        res.status(200).json(news);
    } catch (error) {
        next(error);
    }
};

const searchNews = async (req, res, next) => {
    try {
        const user = await userRepository.findById(req.user.sub);
        if (!user) {
            return res.status(401).json({ error: 'User not found' });
        }
        const news = await newsService.getNews({
            q: req.params.keyword,
            language: user.language,
        });
        res.status(200).json(news);
    } catch (error) {
        next(error);
    }
};

const getReadArticles = async (req, res, next) => {
    try {
        const articles = await newsService.getReadArticles(req.user.sub);
        res.status(200).json({ articles });
    } catch (error) {
        next(error);
    }
};

const getFavouriteArticles = async (req, res, next) => {
    try {
        const articles = await newsService.getFavouriteArticles(req.user.sub);
        res.status(200).json({ articles });
    } catch (error) {
        next(error);
    }
};

const markArticleAsRead = async (req, res, next) => {
    try {
        const article = await newsService.markArticleAsRead(req.user.sub, req.body && req.body.article);
        res.status(200).json({ article });
    } catch (error) {
        next(error);
    }
};

const markArticleAsFavourite = async (req, res, next) => {
    try {
        const article = await newsService.markArticleAsFavourite(req.user.sub, req.body && req.body.article);
        res.status(200).json({ article });
    } catch (error) {
        next(error);
    }
};

const markArticleAsReadById = async (req, res, next) => {
    try {
        const article = await newsService.markArticleAsReadById(
            req.user.sub,
            req.params.id,
            req.body && req.body.article
        );
        res.status(200).json({ article });
    } catch (error) {
        next(error);
    }
};

const markArticleAsFavouriteById = async (req, res, next) => {
    try {
        const article = await newsService.markArticleAsFavouriteById(
            req.user.sub,
            req.params.id,
            req.body && req.body.article
        );
        res.status(200).json({ article });
    } catch (error) {
        next(error);
    }
};

const removeReadArticle = async (req, res, next) => {
    try {
        const removed = await newsService.removeReadArticle(req.user.sub, req.body && req.body.url);
        res.status(200).json({ removed });
    } catch (error) {
        next(error);
    }
};

const removeFavouriteArticle = async (req, res, next) => {
    try {
        const removed = await newsService.removeFavouriteArticle(req.user.sub, req.body && req.body.url);
        res.status(200).json({ removed });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNews,
    searchNews,
    getReadArticles,
    getFavouriteArticles,
    markArticleAsRead,
    markArticleAsFavourite,
    markArticleAsReadById,
    markArticleAsFavouriteById,
    removeReadArticle,
    removeFavouriteArticle,
};
