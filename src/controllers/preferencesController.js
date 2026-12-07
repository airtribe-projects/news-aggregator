const userStore = require('../models/userStore');

// GET /users/preferences — requires the authenticate middleware (sets req.user).
function getPreferences(req, res) {
    return res.status(200).json({ preferences: req.user.preferences });
}

// PUT /users/preferences — body: { "preferences": ["technology", "sports"] },
// already checked by validatePreferencesUpdate (req.validated).
function updatePreferences(req, res) {
    const user = userStore.updatePreferences(req.user.id, req.validated.preferences);
    return res.status(200).json({ message: 'Preferences updated', preferences: user.preferences });
}

module.exports = { getPreferences, updatePreferences };
