const AppError = require('../utils/AppError');
const { normalizeCategories } = require('./preference.validator');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateRequestBody = (body) => {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new AppError('Request body must be an object', 400);
    }
};

const validateEmail = (email) => {
    if (typeof email !== 'string' || !email.trim()) {
        throw new AppError('Email is required', 400);
    }
    if (!emailPattern.test(email.trim())) {
        throw new AppError('Email must be a valid email address', 400);
    }
};

const validateSignup = (req, res, next) => {
    try {
        validateRequestBody(req.body);
        const { name, email, password } = req.body;
        validateEmail(email);
        if (typeof password !== 'string' || password.length < 6) {
            throw new AppError('Password must be at least 6 characters', 400);
        }
        if (typeof name !== 'undefined' && typeof name !== 'string') {
            throw new AppError('Name must be a string', 400);
        }

        if (typeof req.body.preferences !== 'undefined') {
            req.body.preferences = normalizeCategories(req.body.preferences);
        }
        next();
    } catch (error) {
        next(error);
    }
};

const validateLogin = (req, res, next) => {
    try {
        validateRequestBody(req.body);
        validateEmail(req.body.email);
        if (typeof req.body.password !== 'string' || !req.body.password) {
            throw new AppError('Password is required and must be a string', 400);
        }
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = { validateSignup, validateLogin };
