const express = require('express');
const news = require('../controllers/newsController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
    validateNewsQuery,
    validateArticleId,
    validateSearchKeyword,
} = require('../validation/validators');

const router = express.Router();

// Every /news route needs a logged-in user.
router.use(authenticate);

const articleId = validate(validateArticleId, 'params');
const pagination = validate(validateNewsQuery, 'query');

router.get('/', pagination, news.getNews);
router.get('/search/:keyword', validate(validateSearchKeyword, 'params'), pagination, news.search);

router.get('/read', news.getRead);
router.get('/favorites', news.getFavorites);

router.post('/:id/read', articleId, news.markRead);
router.delete('/:id/read', articleId, news.unmarkRead);
router.post('/:id/favorite', articleId, news.markFavorite);
router.delete('/:id/favorite', articleId, news.unmarkFavorite);

module.exports = router;
