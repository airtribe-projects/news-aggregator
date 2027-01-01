const HttpError = require('./HttpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PREFERENCES = 20;

function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim().length > 0;
}

function validatePreferences(preferences) {
    if (!Array.isArray(preferences)) {
        return 'preferences must be an array of strings';
    }
    if (preferences.length > MAX_PREFERENCES) {
        return `preferences can contain at most ${MAX_PREFERENCES} items`;
    }
    if (!preferences.every(isNonEmptyString)) {
        return 'each preference must be a non-empty string';
    }
    return null;
}

function normalizePreferences(preferences) {
    // Trim, lowercase and de-duplicate while keeping the original order.
    return [...new Set(preferences.map((p) => p.trim().toLowerCase()))];
}

function validateSignup(body = {}) {
    const errors = [];
    const { name, email, password, preferences } = body;

    if (!isNonEmptyString(name)) errors.push('name is required');
    if (!isNonEmptyString(email)) errors.push('email is required');
    else if (!EMAIL_RE.test(email.trim())) errors.push('email is invalid');
    if (!isNonEmptyString(password)) errors.push('password is required');
    else if (password.length < 8) errors.push('password must be at least 8 characters');
    if (preferences !== undefined) {
        const prefError = validatePreferences(preferences);
        if (prefError) errors.push(prefError);
    }

    if (errors.length) throw new HttpError(400, 'Validation failed', errors);
}

function validateLogin(body = {}) {
    const errors = [];
    if (!isNonEmptyString(body.email)) errors.push('email is required');
    if (!isNonEmptyString(body.password)) errors.push('password is required');
    if (errors.length) throw new HttpError(400, 'Validation failed', errors);
}

function validatePreferencesBody(body = {}) {
    const prefError = validatePreferences(body.preferences);
    if (prefError) throw new HttpError(400, 'Validation failed', [prefError]);
}

module.exports = {
    validateSignup,
    validateLogin,
    validatePreferencesBody,
    normalizePreferences,
};
