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

    let payload;
    try {
        payload = jwt.verify(token, config.jwtSecret);
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token';
        return next(new HttpError(401, message));
    }

    // Outside the try: a store failure is a server error, not an auth error.
    const user = userStore.findById(payload.sub);
    if (!user) return next(new HttpError(401, 'User no longer exists'));
    req.user = user;
    return next();
}

module.exports = authenticate;
