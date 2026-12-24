const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');
const {
    generateAccessToken,
    generateRefreshToken,
} = require('../utils/jwt');

const publicUser = (user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    preferences: user.preferences,
    language: user.language || null,
});

const register = async ({ name, email, password, preferences, language }) => {
    const existingUser = await userRepository.findByEmail(email);
    if (existingUser) {
        throw new AppError('Email already registered', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let user;
    try {
        user = await userRepository.create({ name, email, passwordHash, preferences, language });
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError('Email already registered', 409);
        }
        throw error;
    }
    return publicUser(user);
};

const login = async (email, password) => {
    const user = await userRepository.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        throw new AppError('Invalid email or password', 401);
    }

    const payload = { sub: user.id, email: user.email };
    const accessToken = generateAccessToken(payload);
    return {
        token: accessToken,
        refreshToken: generateRefreshToken(payload),
        user: publicUser(user),
    };
};

module.exports = { register, login, publicUser };
