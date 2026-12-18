const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const newsController = require('../controllers/news.controller');

const router = express.Router();

router.get('/', authMiddleware, newsController.getNews);
router.get('/search/:keyword', authMiddleware, newsController.searchNews);
router.get('/read', authMiddleware, newsController.getReadArticles);
router.post('/read', authMiddleware, newsController.markArticleAsRead);
router.delete('/read', authMiddleware, newsController.removeReadArticle);
router.get('/favorites', authMiddleware, newsController.getFavouriteArticles);
router.post('/:id/read', authMiddleware, newsController.markArticleAsReadById);
router.post('/:id/favorite', authMiddleware, newsController.markArticleAsFavouriteById);
router.get('/favourites', authMiddleware, newsController.getFavouriteArticles);
router.post('/favourites', authMiddleware, newsController.markArticleAsFavourite);
router.delete('/favourites', authMiddleware, newsController.removeFavouriteArticle);

module.exports = router;
