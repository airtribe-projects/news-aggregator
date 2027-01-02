const express = require('express');
const authenticate = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const news = require('../controllers/newsController');

const router = express.Router();

router.use(authenticate);

router.get('/', asyncHandler(news.getNews));
router.get('/read', asyncHandler(news.getRead));
router.get('/favorites', asyncHandler(news.getFavorites));
router.get('/search/:keyword', asyncHandler(news.searchNews));
router.post('/:id/read', asyncHandler(news.markRead));
router.post('/:id/favorite', asyncHandler(news.markFavorite));

module.exports = router;
