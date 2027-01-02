const HttpError = require('./HttpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PREFERENCES = 20;
// bcrypt ignores everything after the first 72 bytes of input.
const BCRYPT_MAX_BYTES = 72;

function assertObjectBody(body) {
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        throw new HttpError(400, 'Request body must be a JSON object');
    }
}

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

function validateSignup(body) {
    assertObjectBody(body);
    const errors = [];
    const { name, email, password, preferences } = body;

    if (!isNonEmptyString(name)) errors.push('name is required');
    if (!isNonEmptyString(email)) errors.push('email is required');
    else if (!EMAIL_RE.test(email.trim())) errors.push('email is invalid');
    if (!isNonEmptyString(password)) errors.push('password is required');
    else if (password.length < 8) errors.push('password must be at least 8 characters');
    else if (Buffer.byteLength(password, 'utf8') > BCRYPT_MAX_BYTES) {
        errors.push(`password must be at most ${BCRYPT_MAX_BYTES} bytes`);
    }
    if (preferences !== undefined) {
        const prefError = validatePreferences(preferences);
        if (prefError) errors.push(prefError);
    }

    if (errors.length) throw new HttpError(400, 'Validation failed', errors);
}

function validateLogin(body) {
    assertObjectBody(body);
    const errors = [];
    if (!isNonEmptyString(body.email)) errors.push('email is required');
    if (!isNonEmptyString(body.password)) errors.push('password is required');
    if (errors.length) throw new HttpError(400, 'Validation failed', errors);
}

function validatePreferencesBody(body) {
    assertObjectBody(body);
    const prefError = validatePreferences(body.preferences);
    if (prefError) throw new HttpError(400, 'Validation failed', [prefError]);
}

module.exports = {
    validateSignup,
    validateLogin,
    validatePreferencesBody,
    normalizePreferences,
};
