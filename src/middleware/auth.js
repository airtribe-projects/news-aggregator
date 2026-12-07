const jwt = require('jsonwebtoken');
const userStore = require('../models/userStore');
const { JWT_SECRET } = require('../config');

function unauthorized(res, message) {
    // Standard header telling clients which auth scheme this endpoint expects.
    res.set('WWW-Authenticate', 'Bearer');
    return res.status(401).json({ error: message });
}

// Verifies "Authorization: Bearer <token>" and attaches the user to req.user.
function authenticate(req, res, next) {
    const header = req.headers.authorization;
    if (!header) {
        return unauthorized(res, 'Authentication required: missing Authorization header');
    }

    const match = /^Bearer\s+(\S+)\s*$/i.exec(header);
    if (!match) {
        return unauthorized(res, 'Authorization header must be in the format "Bearer <token>"');
    }

    let payload;
    try {
        payload = jwt.verify(match[1], JWT_SECRET);
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
        return unauthorized(res, message);
    }

    // The store is in memory, so a valid token can outlive its user after a restart.
    const user = userStore.findById(payload.id);
    if (!user) {
        return unauthorized(res, 'User for this token no longer exists');
    }

    req.user = user;
    return next();
}

module.exports = authenticate;
