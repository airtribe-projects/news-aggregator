const express = require('express');
const router = express.Router();
const { getNews } = require('../controllers/newsController');
const { authenticateToken } = require('../middleware/auth');

// GET /news - Get news articles based on user preferences (protected)
router.get('/', authenticateToken, getNews);

module.exports = router;
