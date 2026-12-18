const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');

const getPreferences = async (userPayload) => {
    const user = await userRepository.findById(userPayload.sub);
    if (!user) throw new AppError('User not found', 404);
    return user.preferences;
};

const updatePreferences = async (userPayload, preferences) => {
    const user = await userRepository.updatePreferencesById(userPayload.sub, preferences);
    if (!user) throw new AppError('User not found', 404);
    return user.preferences;
};

module.exports = { getPreferences, updatePreferences };
