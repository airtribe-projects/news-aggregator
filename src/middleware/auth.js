const jwt = require('jsonwebtoken');
const config = require('../config');
const userStore = require('../store/userStore');
const HttpError = require('../utils/HttpError');

function authenticate(req, res, next) {
    const header = req.get('Authorization') || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
        return next(new HttpError(401, 'Missing or malformed Authorization header'));
    }

    try {
        const payload = jwt.verify(token, config.jwtSecret);
        const user = userStore.findById(payload.sub);
        if (!user) return next(new HttpError(401, 'User no longer exists'));
        req.user = user;
        return next();
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
        return next(new HttpError(401, message));
    }
}

module.exports = authenticate;
