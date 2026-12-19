const users = require('../config/users');

// Find user by ID
const findUserById = (userId) => {
    return users.find(user => user.id === userId);
};

// Find user and handle not found response
const getUserOrRespond = (userId, res) => {
    const user = findUserById(userId);

    if (!user) {
        res.status(404).json({
            message: 'User not found'
        });
        return null;
    }

    return user;
};

module.exports = {
    findUserById,
    getUserOrRespond
};