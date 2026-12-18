const express = require('express');
const authController = require('../controllers/auth.controller');
const { validateSignup, validateLogin } = require('../validators/auth.validator');

const router = express.Router();

router.post('/signup', validateSignup, authController.signup);
router.post('/register', validateSignup, authController.signup);
router.post('/login', validateLogin, authController.login);
router.post('/refresh-token', authController.refresh);
router.post('/refresh', authController.refresh);

module.exports = router;
