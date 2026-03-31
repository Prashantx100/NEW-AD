const express = require('express');
const validate = require('../middleware/validate');
const authValidation = require('../validations/auth.validation');
const authController = require('../controllers/auth.controller');
const auth = require('../middleware/auth');
const rateLimit = require('express-rate-limit');

const router = express.Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { success: false, message: 'Too many requests, please try again later.' }
});

// Tighter limiter specifically for forgot-password (prevents email spam/abuse)
const forgotPasswordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 3,
    message: { success: false, message: 'Too many password reset requests. Please try again in 15 minutes.' }
});

router.post('/register', authLimiter, validate(authValidation.register), authController.register);
router.post('/login', authLimiter, validate(authValidation.login), authController.login);
router.post('/refresh-token', validate(authValidation.refreshToken), authController.refreshToken);
router.post('/forgot-password', forgotPasswordLimiter, validate(authValidation.forgotPassword), authController.forgotPassword);
router.post('/verify-reset-token', validate(authValidation.verifyResetToken), authController.verifyResetToken);
router.post('/reset-password', authLimiter, validate(authValidation.resetPassword), authController.resetPassword);

router.post('/logout', authController.logout);
router.get('/profile', auth(), authController.getProfile);
router.get('/me', auth(), authController.getProfile);

module.exports = router;
