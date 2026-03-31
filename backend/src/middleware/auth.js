const jwt = require('jsonwebtoken');
const httpStatus = require('http-status');
const config = require('../config/config');
const { ApiError } = require('./error');
const prisma = require('../config/prisma'); // Try to import, might fail if prisma not generated

const auth = () => async (req, res, next) => {
    const authHeader = req.headers.authorization;
// Debug log

    if (!authHeader || !authHeader.startsWith('Bearer ')) {

        return next(new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate'));
    }

    const token = authHeader.split(' ')[1];
// Debug log (partial)

    try {
        const payload = jwt.verify(token, config.jwt.secret);

        // Session invalidation check
        const user = await prisma.users.findUnique({
            where: { user_id: payload.sub },
            select: { password_changed_at: true }
        });

        if (user && user.password_changed_at) {
            const passwordChangedAt = Math.floor(user.password_changed_at.getTime() / 1000);
            if (payload.iat < passwordChangedAt) {
                return next(new ApiError(httpStatus.UNAUTHORIZED, 'Session expired. Please log in again.'));
            }
        }

        req.user = payload;
        next();
    } catch (error) {

        next(new ApiError(httpStatus.UNAUTHORIZED, 'Please authenticate'));
    }
};

module.exports = auth;
