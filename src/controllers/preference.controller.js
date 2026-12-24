const preferenceService = require('../services/preference.service');

const getPreferences = async (req, res, next) => {
    try {
        const preferences = await preferenceService.getPreferences(req.user);
        res.status(200).json(preferences);
    } catch (error) {
        next(error);
    }
};

const updatePreferences = async (req, res, next) => {
    try {
        const preferences = await preferenceService.updatePreferences(
            req.user,
            req.body.preferences,
            req.body.language
        );
        res.status(200).json(preferences);
    } catch (error) {
        next(error);
    }
};

module.exports = { getPreferences, updatePreferences };
