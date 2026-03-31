const httpStatus = require('http-status');
const bcrypt = require('bcrypt');
const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/error');
const emailService = require('./email.service');

const createUser = async (userBody) => {
    if (await isEmailTaken(userBody.email)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }
    if (await isUsernameTaken(userBody.username)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Username already taken');
    }
    const hashedPassword = await bcrypt.hash(userBody.password, 8);
    const user = await prisma.users.create({
        data: {
            ...userBody,
            password: hashedPassword,
            role_id: userBody.role_id || 2, // Default to user role (assuming 2 is user, 1 is admin)
        },
    });
    return user;
};

const getUserByEmail = async (email) => {
    return prisma.users.findUnique({
        where: { email },
    });
};

const getUserById = async (id) => {
    return prisma.users.findUnique({
        where: { user_id: id },
    });
};

const isEmailTaken = async (email, excludeUserId) => {
    const user = await prisma.users.findFirst({
        where: { email, NOT: { user_id: excludeUserId } },
    });
    return !!user;
};

const isUsernameTaken = async (username, excludeUserId) => {
    const user = await prisma.users.findFirst({
        where: { username, NOT: { user_id: excludeUserId } },
    });
    return !!user;
};

const changePassword = async (userId, currentPassword, newPassword) => {
    console.log(`[ChangePassword] Attempting change for user: ${userId}`);
    const user = await getUserById(userId);
    if (!user) {
        console.error(`[ChangePassword] User ${userId} not found`);
        throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }

    console.log(`[ChangePassword] Checking current password match...`);
    const isPasswordMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordMatch) {
        console.error(`[ChangePassword] Current password mismatch for user ${userId}`);
        throw new ApiError(httpStatus.UNAUTHORIZED, 'Current password is incorrect');
    }

    if (currentPassword === newPassword) {
        console.error(`[ChangePassword] New password same as old for user ${userId}`);
        throw new ApiError(httpStatus.BAD_REQUEST, 'New password must be different from current password');
    }

    console.log(`[ChangePassword] Hashing new password...`);
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    console.log(`[ChangePassword] Updating database...`);
    await prisma.users.update({
        where: { user_id: userId },
        data: {
            password: hashedPassword,
            password_changed_at: new Date(),
        },
    });
    console.log(`[ChangePassword] Database update successful.`);

    // Fire email notification
    console.log(`[ChangePassword] Sending confirmation email to ${user.email}...`);
    await emailService.sendPasswordChangedEmail(user.email, {
        customerName: user.username,
        timestamp: new Date().toLocaleString(),
    });

    return { success: true, message: 'Password updated successfully' };
};

const updateProfile = async (userId, updateBody) => {
    const user = await getUserById(userId);
    if (!user) throw new ApiError(httpStatus.NOT_FOUND, 'User not found');

    if (updateBody.username && updateBody.username !== user.username) {
        if (await isUsernameTaken(updateBody.username, userId)) {
            throw new ApiError(httpStatus.BAD_REQUEST, 'Username is already taken.');
        }
    }

    const updatedUser = await prisma.users.update({
        where: { user_id: userId },
        data: {
            ...(updateBody.username && { username: updateBody.username }),
            ...(updateBody.phone_number !== undefined && { phone_number: updateBody.phone_number }),
        }
    });

    delete updatedUser.password;
    return updatedUser;
};

module.exports = {
    createUser,
    getUserByEmail,
    getUserById,
    isEmailTaken,
    isUsernameTaken,
    changePassword,
    updateProfile,
};
