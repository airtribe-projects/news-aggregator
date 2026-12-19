
const express = require('express');
const router = express.Router();

const { signup, login } = require('../controllers/authController');

const {
    signupValidator,
    loginValidator
} = require('../middleware/authValidators');

const validateRequest = require('../middleware/validationMiddleware');

router.post(
    '/signup',
    signupValidator,
    validateRequest,
    signup
);

router.post(
    '/login',
    loginValidator,
    validateRequest,
    login
);

module.exports = router;
