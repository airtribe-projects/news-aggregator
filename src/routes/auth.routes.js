const express = require('express');
const authController = require('../controllers/auth.controller');
const validate = require('../middlewares/validate.middleware');
const { validateSignup, validateLogin } = require('../validators/auth.validator');

const router = express.Router();

router.post('/register', validate(validateSignup), authController.signup);
router.post('/login', validate(validateLogin), authController.login);
router.post('/refresh-token', authController.refresh);

module.exports = router;
