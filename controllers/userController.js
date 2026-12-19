const { getUserOrRespond } = require('../utils/userUtils');

// Get user preferences
const getPreferences = (req, res) => {
    const user = getUserOrRespond(req.user.id, res);

    if (!user) return;

    return res.status(200).json({
        preferences: user.preferences
    });
};

// Update user preferences
const updatePreferences = (req, res) => {
    const { preferences } = req.body;

    const user = getUserOrRespond(req.user.id, res);

    if (!user) return;

    if(!Array.isArray(preferences)) {
        return res.status(400).json({
            message: 'Preferences must be an array'
        });
    }

    if(!preferences.every(item => typeof item === 'string' && item.trim() !== '')) {
        return res.status(400).json({
            message: 'All preferences must be a non-empty string'
        });
    }

    user.preferences = preferences.map(item => item.trim());

    return res.status(200).json({
        message: 'Preferences updated successfully',
        preferences: user.preferences
    });

}

module.exports = {
    getPreferences,
    updatePreferences
};