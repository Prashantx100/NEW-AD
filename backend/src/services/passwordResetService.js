const crypto = require('crypto');
const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');
const emailService = require('./email.service');

const generateResetToken = async (email) => {
    const user = await prisma.users.findUnique({
        where: { email },
        select: { user_id: true, email: true }
    });

    if (!user) {
        return { success: true };
    }

    // Delete unused tokens using ORM
    await prisma.passwordResetToken.deleteMany({
        where: {
            user_id: user.user_id,
            used: false
        }
    });

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Create new token
    await prisma.passwordResetToken.create({
        data: {
            user_id: user.user_id,
            token,
            expires_at: expiresAt
        }
    });

    await emailService.sendResetPasswordEmail(user.email, token);
    return { success: true };
};

const validateResetToken = async (token) => {
    const record = await prisma.passwordResetToken.findUnique({
        where: { token }
    });

    if (!record) {
        return { valid: false, message: 'Invalid or expired reset link. Please request a new one.' };
    }

    if (record.used) {
        return { valid: false, message: 'This reset link has already been used. Please request a new one.' };
    }

    if (new Date() > new Date(record.expires_at)) {
        return { valid: false, message: 'This reset link has expired. Please request a new one.' };
    }

    return { valid: true, userId: record.user_id };
};

const resetPassword = async (token, newPassword) => {
    const validation = await validateResetToken(token);

    if (!validation.valid) {
        return { success: false, message: validation.message };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update the password inside a transaction to ensure both happen
    await prisma.$transaction([
        prisma.users.update({
            where: { user_id: validation.userId },
            data: { password: hashedPassword }
        }),
        prisma.passwordResetToken.update({
            where: { token },
            data: { used: true }
        })
    ]);

    // Optional: send confirmation email
    const user = await prisma.users.findUnique({
        where: { user_id: validation.userId },
        select: { email: true, username: true }
    });
    if (user) {
        await emailService.sendPasswordChangedEmail(user.email, {
            customerName: user.username,
            timestamp: new Date().toLocaleString()
        }).catch(() => {});
    }

    return { success: true };
};

module.exports = {
    generateResetToken,
    validateResetToken,
    resetPassword,
};
