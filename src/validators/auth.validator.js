module.exports = {};
const AppError = require('../utils/AppError');

const validateSignup = (req, res, next) => {
    const { name, email, password } = req.body;
    if (!email || !String(email).trim()) {
        return next(new AppError('Email is required', 400));
    }
    if (!password || String(password).length < 6) {
        return next(new AppError('Password must be at least 6 characters', 400));
    }
    if (typeof name !== 'undefined' && typeof name !== 'string') {
        return next(new AppError('Name must be a string', 400));
    }
    next();
};

const validateLogin = (req, res, next) => {
    if (!req.body.email || !req.body.password) {
        return next(new AppError('Email and password are required', 400));
    }
    next();
};

module.exports = { validateSignup, validateLogin };
