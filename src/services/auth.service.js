module.exports = {};
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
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
});

const register = async ({ name, email, password, preferences }) => {
    const existingUser = userRepository.findByEmail(email);
    if (existingUser) {
        throw new AppError('Email already registered', 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = userRepository.create({
        id: randomUUID(),
        name,
        email,
        passwordHash,
        preferences,
    });
    return publicUser(user);
};

const login = async (email, password) => {
    const user = userRepository.findByEmail(email);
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
