const authService = require('../services/auth.service');
const userRepository = require('../repositories/user.repository');
const {
    verifyRefreshToken,
    generateAccessToken,
    generateRefreshToken,
} = require('../utils/jwt');
const AppError = require('../utils/AppError');
const env = require('../config/env');

const refreshCookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/users',
    maxAge: env.refreshTokenCookieMaxAge,
};

const signup = async (req, res, next) => {
    try {
        const user = await authService.register(req.body);
        res.status(200).json(user);
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const result = await authService.login(req.body.email, req.body.password);
        const { refreshToken, ...response } = result;
        res.cookie('refreshToken', refreshToken, refreshCookieOptions);
        res.status(200).json(response);
    } catch (error) {
        next(error);
    }
};

const refresh = async (req, res, next) => {
    const refreshToken = (req.cookies && req.cookies.refreshToken)
        || (req.body && (req.body.refreshToken || req.body.refresh_token));
    if (!refreshToken) {
        return next(new AppError('Refresh token is required', 401));
    }

    try {
        const payload = verifyRefreshToken(refreshToken);
        const user = await userRepository.findById(payload.sub);
        if (!user) {
            return next(new AppError('User not found', 401));
        }

        const tokenPayload = { sub: user.id, email: user.email };
        const accessToken = generateAccessToken(tokenPayload);
        res.cookie(
            'refreshToken',
            generateRefreshToken(tokenPayload),
            refreshCookieOptions
        );
        res.status(200).json({ token: accessToken, accessToken });
    } catch (error) {
        if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
            return next(new AppError('Invalid or expired refresh token', 401));
        }
        next(error);
    }
};

module.exports = { signup, login, refresh };
