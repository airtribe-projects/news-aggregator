const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userStore = require('../models/userStore');
const { JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_SALT_ROUNDS } = require('../config');

// POST /users/signup — input already checked by validateRegistration (req.validated).
async function register(req, res, next) {
    try {
        const { name, email, password, preferences } = req.validated;

        if (userStore.findByEmail(email)) {
            return res.status(409).json({ error: 'User with this email already exists' });
        }

        const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
        const user = userStore.create({ name, email, passwordHash, preferences });

        return res.status(200).json({
            message: 'User registered successfully',
            user: { id: user.id, name: user.name, email: user.email, preferences: user.preferences },
        });
    } catch (err) {
        return next(err);
    }
}

// POST /users/login — input already checked by validateLogin (req.validated).
async function login(req, res, next) {
    try {
        const { email, password } = req.validated;

        const user = userStore.findByEmail(email);
        // Same response for unknown email and wrong password, so callers can't probe which emails exist.
        const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;
        if (!passwordMatches) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
            expiresIn: JWT_EXPIRES_IN,
        });

        return res.status(200).json({ message: 'Login successful', token });
    } catch (err) {
        return next(err);
    }
}

module.exports = { register, login };
