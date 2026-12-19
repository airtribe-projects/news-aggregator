
const { fetchNews } = require('../services/newsService');
const { getUserOrRespond } = require('../utils/userUtils');

const getNews = async (req, res) => {
    try {
        const user = getUserOrRespond(req.user.id, res);

        if (!user) return;

        if (!Array.isArray(user.preferences) || user.preferences.length === 0) {
            return res.status(400).json({
                message: 'Please add your news preferences first'
            });
        }

        const newsData = await fetchNews(user.preferences);

        return res.status(200).json({
            message: 'News fetched successfully',
            news: newsData.articles,
            totalArticles: newsData.totalArticles
        });

    } catch (error) {
        console.error('Error fetching news:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getNews
};
