const httpStatus = require('http-status');
const bcrypt = require('bcrypt');
const userService = require('./user.service');
const tokenService = require('./token.service');
const emailService = require('./email.service');
const passwordResetService = require('./passwordResetService');
const { ApiError } = require('../middleware/error');

const ROLE_ADMIN = 1;
const ROLE_CUSTOMER = 2;

const loginUserWithEmailAndPassword = async (email, password, requestedRoleId) => {
    const user = await userService.getUserByEmail(email);
    if (!user) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect email or password');
    }
    if (!user.is_active) {
        throw new ApiError(httpStatus.FORBIDDEN, 'Your account has been disabled. Please contact support.');
    }
    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Incorrect email or password');
    }

    // Role enforcement: ensure the user is logging in through the correct portal
    if (requestedRoleId !== undefined && requestedRoleId !== null) {
        const parsedRole = parseInt(requestedRoleId, 10);
        if (parsedRole === ROLE_ADMIN && user.role_id !== ROLE_ADMIN) {
            throw new ApiError(httpStatus.FORBIDDEN, 'Access denied. This portal is for administrators only. Please use the user login.');
        }
        if (parsedRole === ROLE_CUSTOMER && user.role_id === ROLE_ADMIN) {
            throw new ApiError(httpStatus.FORBIDDEN, 'Access denied. Admin accounts must use the Admin Login portal.');
        }
    }

    return user;
};

const refreshAuth = async (refreshToken) => {
    try {
        const refreshPayload = await tokenService.verifyToken(refreshToken, 'refresh');
        const user = await userService.getUserById(refreshPayload.sub);
        if (!user) {
            throw new Error();
        }
        return tokenService.generateAuthTokens(user);
    } catch (error) {
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate');
    }
};

const resetPasswordTokenRequest = async (email) => {
    // Delegate entirely to passwordResetService — always returns success regardless of email existence
    return passwordResetService.generateResetToken(email);
};

const resetPasswordTokenRequestStrict = async (email) => {
    const prisma = require('../config/prisma');
    const users = await prisma.$queryRaw`
        SELECT user_id FROM users WHERE email = ${email} LIMIT 1
    `;
    if (!users || users.length === 0) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'No account found with this email address. Please check and try again.');
    }
    return passwordResetService.generateResetToken(email);
};

const validateResetToken = async (token) => {
    return passwordResetService.validateResetToken(token);
};

const resetPassword = async (token, newPassword) => {
    const result = await passwordResetService.resetPassword(token, newPassword);
    if (!result.success) {
        throw new ApiError(httpStatus.BAD_REQUEST, result.message);
    }
};

const logout = async (refreshToken) => {
    // Stateless logout for now as DB blacklist isn't required by specs.
};

module.exports = {
    loginUserWithEmailAndPassword,
    refreshAuth,
    resetPasswordTokenRequest,
    resetPasswordTokenRequestStrict,
    validateResetToken,
    resetPassword,
    logout,
};
