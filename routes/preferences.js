const express = require('express');
const router = express.Router();
const { getPreferences, updatePreferences } = require('../controllers/preferencesController');
const { authenticateToken } = require('../middleware/auth');

// GET /users/preferences - Get user preferences (protected)
router.get('/preferences', authenticateToken, getPreferences);

// PUT /users/preferences - Update user preferences (protected)
router.put('/preferences', authenticateToken, updatePreferences);

module.exports = router;
