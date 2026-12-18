module.exports = {};
const { verifyAccessToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');

module.exports = (req, res, next) => {
    const authorization = req.headers.authorization;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        return next(new AppError('Authentication token is required', 401));
    }

    try {
        req.user = verifyAccessToken(authorization.slice(7));
        next();
    } catch (error) {
        next(new AppError('Invalid or expired access token', 401));
    }
};
