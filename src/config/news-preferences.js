const providerCategoryByPreference = Object.freeze({
    business: 'business',
    comics: 'entertainment',
    entertainment: 'entertainment',
    games: 'entertainment',
    general: 'general',
    health: 'health',
    movies: 'entertainment',
    science: 'science',
    sports: 'sports',
    technology: 'technology',
});

const allowedCategories = new Set(Object.keys(providerCategoryByPreference));
const allowedLanguages = new Set([
    'ar',
    'de',
    'en',
    'es',
    'fr',
    'he',
    'it',
    'nl',
    'no',
    'pt',
    'ru',
    'sv',
    'ud',
    'zh',
]);

module.exports = {
    allowedCategories,
    allowedLanguages,
    providerCategoryByPreference,
};
