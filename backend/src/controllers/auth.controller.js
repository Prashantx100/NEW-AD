const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { ApiError } = require('../middleware/error');
const { authService, userService, tokenService } = require('../services');

const register = catchAsync(async (req, res) => {
    const userBody = req.body;
    if (userBody.email) userBody.email = userBody.email.trim();
    if (userBody.username) userBody.username = userBody.username.trim();
    const user = await userService.createUser(userBody);
    const tokens = await tokenService.generateAuthTokens(user);
    res.status(httpStatus.CREATED).send({ success: true, message: 'User registered successfully', data: { user, tokens } });
});

const login = catchAsync(async (req, res) => {
    const { email, password, role_id } = req.body;
    const user = await authService.loginUserWithEmailAndPassword(email.trim(), password, role_id);
    const tokens = await tokenService.generateAuthTokens(user);
    res.send({ success: true, message: 'Login successful', data: { user, tokens } });
});

const getProfile = catchAsync(async (req, res) => {
    const user = await userService.getUserById(req.user.sub);
    if (!user) {
        throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    res.send({ success: true, message: 'Profile fetched', data: { user } });
});

const refreshToken = catchAsync(async (req, res) => {
    const tokens = await authService.refreshAuth(req.body.refreshToken);
    res.send({ success: true, message: 'Token refreshed', data: { ...tokens } });
});

const forgotPassword = catchAsync(async (req, res) => {
    await authService.resetPasswordTokenRequestStrict(req.body.email);
    res.send({ success: true, message: 'Reset link sent! Please check your email for password reset instructions.' });
});

const verifyResetToken = catchAsync(async (req, res) => {
    const result = await authService.validateResetToken(req.body.token);
    res.send({ success: true, data: result });
});

const resetPassword = catchAsync(async (req, res) => {
    await authService.resetPassword(req.body.token, req.body.password);
    res.send({ success: true, message: 'Password reset successfully', data: {} });
});

const logout = catchAsync(async (req, res) => {
    await authService.logout(req.body.refreshToken);
    res.send({ success: true, message: 'Logout successful', data: {} });
});

module.exports = {
    register,
    login,
    getProfile,
    refreshToken,
    forgotPassword,
    verifyResetToken,
    resetPassword,
    logout
};
