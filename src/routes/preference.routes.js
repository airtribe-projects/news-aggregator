module.exports = {};
const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const preferenceController = require('../controllers/preference.controller');

const router = express.Router();

router.get('/preferences', authMiddleware, preferenceController.getPreferences);
router.put('/preferences', authMiddleware, preferenceController.updatePreferences);

module.exports = router;
