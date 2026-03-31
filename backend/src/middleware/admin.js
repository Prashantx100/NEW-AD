const httpStatus = require('http-status');
const { ApiError } = require('./error');
const prisma = require('../config/prisma');

const isAdmin = async (req, res, next) => {
    try {
        const userId = req.user.sub;
        const user = await prisma.users.findUnique({
            where: { user_id: userId },
            include: { role: true }
        });

        if (!user) {
            return next(new ApiError(httpStatus.FORBIDDEN, 'Forbidden: Admins only'));
        }
        // Allow by role name (case-insensitive) or by role_id 1 (admin)
        const roleName = user.role ? (user.role.name || '').toLowerCase() : '';
        const isAdminRole = roleName === 'admin' || user.role_id === 1;
        if (!isAdminRole) {
            return next(new ApiError(httpStatus.FORBIDDEN, 'Forbidden: Admins only'));
        }

        req.adminUser = user;
        next();
    } catch (error) {
        next(new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Internal Server Error'));
    }
};

module.exports = isAdmin;
