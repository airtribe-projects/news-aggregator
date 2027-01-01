const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const userStore = require('../store/userStore');
const HttpError = require('../utils/HttpError');
const {
    validateSignup,
    validateLogin,
    validatePreferencesBody,
    normalizePreferences,
} = require('../utils/validators');

async function signup(req, res) {
    validateSignup(req.body);
    const { name, email, password, preferences = [] } = req.body;

    if (userStore.findByEmail(email.trim())) {
        throw new HttpError(409, 'A user with this email already exists');
    }

    const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
    const user = userStore.create({
        name: name.trim(),
        email: email.trim(),
        passwordHash,
        preferences: normalizePreferences(preferences),
    });

    res.status(200).json({
        message: 'User registered successfully',
        user: { id: user.id, name: user.name, email: user.email, preferences: user.preferences },
    });
}

async function login(req, res) {
    validateLogin(req.body);
    const { email, password } = req.body;

    const user = userStore.findByEmail(email.trim());
    // Same message for unknown email and wrong password to avoid user enumeration.
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) throw new HttpError(401, 'Invalid email or password');

    const token = jwt.sign({ sub: user.id, email: user.email }, config.jwtSecret, {
        expiresIn: config.jwtExpiresIn,
    });
    res.status(200).json({ token });
}

function getPreferences(req, res) {
    res.status(200).json({ preferences: req.user.preferences });
}

function updatePreferences(req, res) {
    validatePreferencesBody(req.body);
    req.user.preferences = normalizePreferences(req.body.preferences);
    res.status(200).json({ message: 'Preferences updated', preferences: req.user.preferences });
}

module.exports = { signup, login, getPreferences, updatePreferences };
