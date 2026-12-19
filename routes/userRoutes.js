const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');
const { getPreferences, updatePreferences } = require('../controllers/userController');

router.get('/protected', authMiddleware, (req, res) => {
    res.status(200).json({
        message: 'You are authenticated',
        user: req.user
    });
});

// Get user preferences
router.get('/preferences', authMiddleware, getPreferences);

// Update user preferences
router.put('/preferences', authMiddleware, updatePreferences);

module.exports = router;