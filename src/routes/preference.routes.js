const express = require('express');
const authMiddleware = require('../middlewares/auth.middleware');
const validate = require('../middlewares/validate.middleware');
const preferenceController = require('../controllers/preference.controller');
const { validatePreferences } = require('../validators/preference.validator');

const router = express.Router();

router.get('/preferences', authMiddleware, preferenceController.getPreferences);
router.put('/preferences', authMiddleware, validate(validatePreferences), preferenceController.updatePreferences);

module.exports = router;
