module.exports = {};
const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const newsController = require('../controllers/news.controller');

const router = express.Router();

router.get('/', authMiddleware, newsController.getNews);

module.exports = router;
