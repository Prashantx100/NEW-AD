const jwt = require('jsonwebtoken');
const moment = require('moment');
const config = require('../config/config');

const generateToken = (userId, expires, type, secret = config.jwt.secret) => {
    const payload = {
        sub: userId,
        iat: moment().unix(),
        exp: expires.unix(),
        type,
    };
    return jwt.sign(payload, secret);
};

const generateAuthTokens = async (user) => {
    const accessTokenExpires = moment().add(config.jwt.accessExpirationMinutes, 'minutes');
    const accessToken = generateToken(user.user_id, accessTokenExpires, 'access');

    const refreshTokenExpires = moment().add(config.jwt.refreshExpirationDays, 'days');
    const refreshToken = generateToken(user.user_id, refreshTokenExpires, 'refresh', config.jwt.refreshSecret);

    return {
        access: {
            token: accessToken,
            expires: accessTokenExpires.toDate(),
        },
        refresh: {
            token: refreshToken,
            expires: refreshTokenExpires.toDate(),
        },
    };
};

const generateResetPasswordToken = (email) => {
    const expires = moment().add(config.jwt.resetPasswordExpirationMinutes, 'minutes');
    const resetPasswordToken = generateToken(email, expires, 'resetPassword');
    return resetPasswordToken;
};

const verifyToken = async (token, type) => {
    const secret = type === 'refresh' ? config.jwt.refreshSecret : config.jwt.secret;
    const payload = jwt.verify(token, secret);
    if (payload.type !== type) {
        throw new Error('Invalid token type');
    }
    return payload;
};

module.exports = {
    generateToken,
    generateAuthTokens,
    generateResetPasswordToken,
    verifyToken,
};
