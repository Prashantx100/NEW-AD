const authService = require('./auth.service');
const userService = require('./user.service');
const tokenService = require('./token.service');
const dataService = require('./data.service');
const transactionService = require('./transaction.service');
const adminService = require('./admin.service');
const emailService = require('./email.service');
const paymentService = require('./payment.service');

module.exports = {
    authService,
    userService,
    tokenService,
    dataService,
    transactionService,
    adminService,
    emailService,
    paymentService
};
