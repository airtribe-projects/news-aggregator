const AppError = require('../utils/AppError');
const { normalizeCategories, normalizeLanguage } = require('./preference.validator');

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
    return email.trim().toLowerCase();
};

const validateSignup = (req) => {
    validateRequestBody(req.body);
    const { name, email, password } = req.body;
    req.body.email = validateEmail(email);
    if (typeof password !== 'string' || password.length < 6) {
        throw new AppError('Password must be at least 6 characters', 400);
    }
    if (typeof name !== 'undefined' && typeof name !== 'string') {
        throw new AppError('Name must be a string', 400);
    }

    if (typeof req.body.preferences !== 'undefined') {
        req.body.preferences = normalizeCategories(req.body.preferences);
    }
    if (typeof req.body.language !== 'undefined') {
        req.body.language = normalizeLanguage(req.body.language);
    }
};

const validateLogin = (req) => {
    validateRequestBody(req.body);
    req.body.email = validateEmail(req.body.email);
    if (typeof req.body.password !== 'string' || !req.body.password) {
        throw new AppError('Password is required and must be a string', 400);
    }
};

module.exports = { validateSignup, validateLogin };
