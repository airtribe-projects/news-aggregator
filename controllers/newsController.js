
const User = require('../models/userModel');
const { fetchNews } = require('../services/newsService');

const getNews = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        const news = await fetchNews(user.preferences);

        return res.status(200).json({
            news
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getNews };
