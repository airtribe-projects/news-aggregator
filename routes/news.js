const express = require('express');
const auth = require('../middlewares/auth');
const {
  getNews,
  markRead,
  markFavorite,
  getRead,
  getFavorites,
  search,
} = require('../controllers/newsController');

const router = express.Router();

router.get('/', auth, getNews);
router.get('/read', auth, getRead);
router.get('/favorites', auth, getFavorites);
router.get('/search/:keyword', auth, search);
router.post('/:id/read', auth, markRead);
router.post('/:id/favorite', auth, markFavorite);

module.exports = router;