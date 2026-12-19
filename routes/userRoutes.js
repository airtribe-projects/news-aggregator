
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/authMiddleware');

const {
    getPreferences,
    updatePreferences
} = require('../controllers/userController');

const preferenceValidator = require('../middleware/preferenceValidators');
const validateRequest = require('../middleware/validationMiddleware');

router.get('/preferences', authMiddleware, getPreferences);

router.put(
    '/preferences',
    authMiddleware,
    preferenceValidator,
    validateRequest,
    updatePreferences
);

module.exports = router;
