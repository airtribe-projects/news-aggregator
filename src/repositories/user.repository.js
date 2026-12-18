module.exports = {};
const users = new Map();

const normalizeEmail = (email) => email.trim().toLowerCase();

module.exports = {
    findByEmail(email) {
        return users.get(normalizeEmail(email)) || null;
    },

    findById(id) {
        for (const user of users.values()) {
            if (user.id === id) return user;
        }
        return null;
    },

    create(user) {
        const storedUser = {
            ...user,
            email: normalizeEmail(user.email),
            preferences: Array.isArray(user.preferences) ? user.preferences : [],
        };
        users.set(storedUser.email, storedUser);
        return storedUser;
    },

    updatePreferences(email, preferences) {
        const key = normalizeEmail(email);
        const user = users.get(key);
        if (!user) return null;
        user.preferences = preferences;
        return user;
    },
};
