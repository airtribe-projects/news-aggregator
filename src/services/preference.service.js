const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');

const getPreferences = async (userPayload) => {
    const user = await userRepository.findById(userPayload.sub);
    if (!user) throw new AppError('User not found', 404);
    return { preferences: user.preferences, language: user.language || null };
};

const updatePreferences = async (userPayload, preferences, language) => {
    const user = await userRepository.updatePreferencesById(userPayload.sub, preferences, language);
    if (!user) throw new AppError('User not found', 404);
    return { preferences: user.preferences, language: user.language || null };
};

module.exports = { getPreferences, updatePreferences };
