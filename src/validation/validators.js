// Request validators. Each takes the raw input and returns { errors, value }:
// errors is a list of { field, message } (empty when valid), value is the cleaned input.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 100;
const EMAIL_MAX = 254;
const PASSWORD_MIN = 8;
const PASSWORD_MAX_BYTES = 72; // bcrypt ignores everything past 72 bytes
const PREFERENCES_MAX = 20;
const PREFERENCE_MAX_LENGTH = 50;
// Letters (any language), digits, spaces and hyphens; must start with a letter or digit.
const PREFERENCE_REGEX = /^[\p{L}\p{N}][\p{L}\p{N} -]*$/u;

function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function typeName(value) {
    if (value === null) return 'null';
    if (Array.isArray(value)) return 'array';
    return typeof value;
}

// Checks presence and type of a required string field. Returns the error, or null.
function requireString(body, field) {
    const value = body[field];
    if (value === undefined || value === null || value === '') {
        return { field, message: `${field} is required` };
    }
    if (typeof value !== 'string') {
        return { field, message: `${field} must be a string, got ${typeName(value)}` };
    }
    return null;
}

function validatePreferences(value, field = 'preferences') {
    if (value === undefined) {
        return { errors: [{ field, message: `${field} is required` }] };
    }
    if (!Array.isArray(value)) {
        return { errors: [{ field, message: `${field} must be an array of strings, got ${typeName(value)}` }] };
    }
    if (value.length > PREFERENCES_MAX) {
        return { errors: [{ field, message: `${field} can have at most ${PREFERENCES_MAX} items` }] };
    }

    const errors = [];
    value.forEach((item, i) => {
        const itemField = `${field}[${i}]`;
        if (typeof item !== 'string') {
            errors.push({ field: itemField, message: `must be a string, got ${typeName(item)}` });
            return;
        }
        const trimmed = item.trim();
        if (!trimmed) {
            errors.push({ field: itemField, message: 'must not be empty' });
        } else if (trimmed.length > PREFERENCE_MAX_LENGTH) {
            errors.push({ field: itemField, message: `must be at most ${PREFERENCE_MAX_LENGTH} characters` });
        } else if (!PREFERENCE_REGEX.test(trimmed)) {
            errors.push({ field: itemField, message: 'may only contain letters, numbers, spaces and hyphens' });
        }
    });
    if (errors.length) return { errors };

    // Lowercase and drop duplicates: ["Sports", "sports "] -> ["sports"]
    return { errors: [], value: [...new Set(value.map((p) => p.trim().toLowerCase()))] };
}

function validateRegistration(body) {
    if (!isPlainObject(body)) {
        return { errors: [{ field: 'body', message: 'Request body must be a JSON object' }] };
    }
    const errors = [];

    const nameError = requireString(body, 'name');
    if (nameError) errors.push(nameError);
    else if (!body.name.trim()) errors.push({ field: 'name', message: 'name is required' });
    else if (body.name.trim().length > NAME_MAX) {
        errors.push({ field: 'name', message: `name must be at most ${NAME_MAX} characters` });
    }

    const emailError = requireString(body, 'email');
    if (emailError) errors.push(emailError);
    else {
        const email = body.email.trim();
        if (email.length > EMAIL_MAX) {
            errors.push({ field: 'email', message: `email must be at most ${EMAIL_MAX} characters` });
        } else if (!EMAIL_REGEX.test(email)) {
            errors.push({ field: 'email', message: 'email must be a valid email address' });
        }
    }

    const passwordError = requireString(body, 'password');
    if (passwordError) errors.push(passwordError);
    else {
        const { password } = body;
        if (password.length < PASSWORD_MIN) {
            errors.push({ field: 'password', message: `password must be at least ${PASSWORD_MIN} characters` });
        } else if (Buffer.byteLength(password, 'utf8') > PASSWORD_MAX_BYTES) {
            errors.push({ field: 'password', message: `password must be at most ${PASSWORD_MAX_BYTES} bytes` });
        } else if (!/\p{L}/u.test(password) || !/\p{N}/u.test(password)) {
            errors.push({ field: 'password', message: 'password must contain at least one letter and one number' });
        }
    }

    let preferences = [];
    if (body.preferences !== undefined) {
        const result = validatePreferences(body.preferences);
        errors.push(...result.errors);
        preferences = result.value;
    }

    if (errors.length) return { errors };
    return {
        errors: [],
        value: {
            name: body.name.trim(),
            email: body.email.trim().toLowerCase(),
            password: body.password,
            preferences,
        },
    };
}

// Login only checks presence and type, so it doesn't reveal the password rules.
function validateLogin(body) {
    if (!isPlainObject(body)) {
        return { errors: [{ field: 'body', message: 'Request body must be a JSON object' }] };
    }
    const errors = [requireString(body, 'email'), requireString(body, 'password')].filter(Boolean);
    if (errors.length) return { errors };
    return { errors: [], value: { email: body.email.trim().toLowerCase(), password: body.password } };
}

function validatePreferencesUpdate(body) {
    if (!isPlainObject(body)) {
        return { errors: [{ field: 'body', message: 'Request body must be a JSON object' }] };
    }
    const result = validatePreferences(body.preferences);
    if (result.errors.length) return result;
    return { errors: [], value: { preferences: result.value } };
}

function parsePositiveInt(value) {
    return /^\d+$/.test(String(value)) ? Number(value) : NaN;
}

function validateNewsQuery(query) {
    const errors = [];
    const page = query.page === undefined ? 1 : parsePositiveInt(query.page);
    const pageSize = query.pageSize === undefined ? 20 : parsePositiveInt(query.pageSize);

    if (!(page >= 1)) errors.push({ field: 'page', message: 'page must be a positive integer' });
    if (!(pageSize >= 1 && pageSize <= 100)) {
        errors.push({ field: 'pageSize', message: 'pageSize must be an integer between 1 and 100' });
    }
    if (errors.length) return { errors };
    return { errors: [], value: { page, pageSize } };
}

const ARTICLE_ID_REGEX = /^[a-f0-9]{16}$/;
const KEYWORD_MAX_LENGTH = 100;

// Route params for /news/:id/...
function validateArticleId(params) {
    if (!ARTICLE_ID_REGEX.test(params.id || '')) {
        return { errors: [{ field: 'id', message: 'id must be a 16-character article id from GET /news' }] };
    }
    return { errors: [], value: { id: params.id } };
}

// Route params for /news/search/:keyword
function validateSearchKeyword(params) {
    const keyword = (params.keyword || '').trim();
    if (!keyword) {
        return { errors: [{ field: 'keyword', message: 'keyword is required' }] };
    }
    if (keyword.length > KEYWORD_MAX_LENGTH) {
        return { errors: [{ field: 'keyword', message: `keyword must be at most ${KEYWORD_MAX_LENGTH} characters` }] };
    }
    if (!PREFERENCE_REGEX.test(keyword)) {
        return { errors: [{ field: 'keyword', message: 'keyword may only contain letters, numbers, spaces and hyphens' }] };
    }
    return { errors: [], value: { keyword } };
}

module.exports = {
    validateRegistration,
    validateLogin,
    validatePreferencesUpdate,
    validateNewsQuery,
    validateArticleId,
    validateSearchKeyword,
};
