module.exports = {};
const newsService = require('../services/news.service');

const getNews = async (req, res, next) => {
    try {
        res.status(200).json({ news: await newsService.getNews(req.user) });
    } catch (error) {
        next(error);
    }
};

module.exports = { getNews };
