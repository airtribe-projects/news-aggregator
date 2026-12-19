
const User = require('../models/userModel');

const getPreferences = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        return res.status(200).json({
            preferences: user.preferences
        });
    } catch (error) {
        next(error);
    }
};

const updatePreferences = async (req, res, next) => {
    try {
        const { preferences } = req.body;

        if (!Array.isArray(preferences)) {
            return res.status(400).json({
                message: 'Preferences must be an array'
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { preferences },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        return res.status(200).json({
            message: 'Preferences updated successfully',
            preferences: user.preferences
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPreferences,
    updatePreferences
};
