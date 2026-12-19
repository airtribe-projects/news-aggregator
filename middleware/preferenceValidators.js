
const { body } = require('express-validator');

const preferenceValidator = [
    body('preferences')
        .exists()
        .withMessage('Preferences are required')
        .isArray()
        .withMessage('Preferences must be an array'),

    body('preferences.*')
        .isString()
        .withMessage('Each preference must be a string')
        .trim()
        .notEmpty()
        .withMessage('Preference cannot be empty')
];

module.exports = preferenceValidator;
