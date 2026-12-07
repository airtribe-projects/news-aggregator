const express = require('express');
const { register, login } = require('../controllers/authController');
const { getPreferences, updatePreferences } = require('../controllers/preferencesController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
    validateRegistration,
    validateLogin,
    validatePreferencesUpdate,
} = require('../validation/validators');

const router = express.Router();

router.post('/signup', validate(validateRegistration), register);
router.post('/register', validate(validateRegistration), register); // alias for /signup
router.post('/login', validate(validateLogin), login);

// Protected routes: authenticate runs first, so unauthenticated callers get 401 before any validation.
router.get('/preferences', authenticate, getPreferences);
router.put('/preferences', authenticate, validate(validatePreferencesUpdate), updatePreferences);

module.exports = router;
