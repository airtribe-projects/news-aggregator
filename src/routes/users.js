const express = require('express');
const authenticate = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const users = require('../controllers/userController');

const router = express.Router();

router.post('/signup', asyncHandler(users.signup));
router.post('/register', asyncHandler(users.signup)); // alias
router.post('/login', asyncHandler(users.login));
router.get('/preferences', authenticate, asyncHandler(users.getPreferences));
router.put('/preferences', authenticate, asyncHandler(users.updatePreferences));

module.exports = router;
