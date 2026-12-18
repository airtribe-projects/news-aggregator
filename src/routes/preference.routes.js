const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const preferenceController = require('../controllers/preference.controller');
const { validatePreferences } = require('../validators/preference.validator');

const router = express.Router();

router.get('/preferences', authMiddleware, preferenceController.getPreferences);
router.put('/preferences', authMiddleware, validatePreferences, preferenceController.updatePreferences);

module.exports = router;
