module.exports = {};
const jwt = require('jsonwebtoken');
const env = require('../config/env');

const generateAccessToken = (payload) => jwt.sign(
    payload,
    env.jwtAccessSecret,
    { expiresIn: env.accessTokenExpiresIn }
);

const generateRefreshToken = (payload) => jwt.sign(
    payload,
    env.jwtRefreshSecret,
    { expiresIn: env.refreshTokenExpiresIn }
);

const verifyAccessToken = (token) => jwt.verify(token, env.jwtAccessSecret);
const verifyRefreshToken = (token) => jwt.verify(token, env.jwtRefreshSecret);

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
};
