const AppError = require('../utils/AppError');
const { allowedCategories, allowedLanguages } = require('../config/news-preferences');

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

const normalizeLanguage = (language) => {
    if (language === null) return null;
    if (typeof language !== 'string') {
        throw new AppError('Language must be a supported two-letter code', 400);
    }

    const normalizedLanguage = language.trim().toLowerCase();
    if (!allowedLanguages.has(normalizedLanguage)) {
        throw new AppError(
            `Unsupported language "${language}". Allowed languages: ${Array.from(allowedLanguages).join(', ')}`,
            400
        );
    }

    return normalizedLanguage;
};

const validatePreferences = (req) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        throw new AppError('Request body must be an object', 400);
    }
    req.body.preferences = normalizeCategories(req.body.preferences);
    if (typeof req.body.language !== 'undefined') {
        req.body.language = normalizeLanguage(req.body.language);
    }
};

module.exports = {
    allowedCategories,
    allowedLanguages,
    normalizeCategories,
    normalizeLanguage,
    validatePreferences,
};
