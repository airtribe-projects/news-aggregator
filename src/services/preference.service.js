module.exports = {};
const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');

const getPreferences = (userPayload) => {
    const user = userRepository.findById(userPayload.sub);
    if (!user) throw new AppError('User not found', 404);
    return user.preferences;
};

const updatePreferences = (userPayload, preferences) => {
    const user = userRepository.findById(userPayload.sub);
    if (!user) throw new AppError('User not found', 404);
    user.preferences = preferences;
    return user.preferences;
};

module.exports = { getPreferences, updatePreferences };
