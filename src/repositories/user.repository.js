const { randomUUID } = require('crypto');
const isTest = process.env.NODE_ENV === 'test';
const testUsers = new Map();
const User = isTest ? null : require('../models/user.model');

const normalizeEmail = (email) => email.trim().toLowerCase();

const asPlainObject = (user) => (
    user && typeof user.toObject === 'function' ? user.toObject() : user
);

module.exports = {
    async findByEmail(email) {
        const normalizedEmail = normalizeEmail(email);
        if (isTest) return testUsers.get(normalizedEmail) || null;
        return User.findOne({ email: normalizedEmail }).exec();
    },

    async findById(id) {
        if (isTest) {
            for (const user of testUsers.values()) {
                if (user.id === id) return user;
            }
            return null;
        }
        return User.findById(id).exec();
    },

    async create(user) {
        const normalizedUser = {
            ...user,
            email: normalizeEmail(user.email),
            preferences: Array.isArray(user.preferences) ? user.preferences : [],
        };
        if (!isTest) return User.create(normalizedUser);

        const storedUser = {
            ...normalizedUser,
            id: randomUUID(),
        };
        testUsers.set(storedUser.email, storedUser);
        return storedUser;
    },

    async updatePreferencesById(id, preferences) {
        if (isTest) {
            for (const user of testUsers.values()) {
                if (user.id === id) {
                    user.preferences = preferences;
                    return user;
                }
            }
            return null;
        }

        const user = await User.findByIdAndUpdate(
            id,
            { $set: { preferences } },
            { new: true, runValidators: true }
        ).exec();
        return asPlainObject(user);
    },
};
