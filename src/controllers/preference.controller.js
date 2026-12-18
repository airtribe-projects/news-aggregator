module.exports = {};
const preferenceService = require('../services/preference.service');

const getPreferences = (req, res, next) => {
    try {
        res.status(200).json({ preferences: preferenceService.getPreferences(req.user) });
    } catch (error) {
        next(error);
    }
};

const updatePreferences = (req, res, next) => {
    try {
        const preferences = Array.isArray(req.body.preferences) ? req.body.preferences : [];
        res.status(200).json({
            preferences: preferenceService.updatePreferences(req.user, preferences),
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getPreferences, updatePreferences };
