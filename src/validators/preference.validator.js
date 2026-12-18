const AppError = require('../utils/AppError');

const allowedCategories = new Set([
    'business',
    'comics',
    'entertainment',
    'games',
    'general',
    'health',
    'movies',
    'science',
    'sports',
    'technology',
]);

const normalizeCategories = (preferences) => {
    if (!Array.isArray(preferences)) {
        throw new AppError('Preferences must be an array', 400);
    }

    return preferences.map((category) => {
        if (typeof category !== 'string') {
            throw new AppError('Each preference must be a valid news category', 400);
        }

        const normalizedCategory = category.trim().toLowerCase();
        if (!allowedCategories.has(normalizedCategory)) {
            throw new AppError(
                `Invalid news category "${category}". Allowed categories: ${Array.from(allowedCategories).join(', ')}`,
                400
            );
        }

        return normalizedCategory;
    });
};

const validatePreferences = (req, res, next) => {
    try {
        if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
            throw new AppError('Request body must be an object', 400);
        }
        req.body.preferences = normalizeCategories(req.body && req.body.preferences);
        next();
    } catch (error) {
        next(error);
    }
};

module.exports = { allowedCategories, normalizeCategories, validatePreferences };
