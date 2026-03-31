const express = require('express');
const authRoute = require('./auth.route');
const userRoute = require('./user.route');
const dataRoute = require('./data.route');
const contactRoute = require('./contact.route');

const transactionRoute = require('./transaction.route');
const adminRoute = require('./admin.route');
const paymentRoute = require('./payment.route');

const router = express.Router();

const defaultRoutes = [
    {
        path: '/auth',
        route: authRoute,
    },
    {
        path: '/user',
        route: userRoute,
    },
    {
        path: '/', // Mounting at root of /api so /api/cities works, or I can split them. Instructions say /api/cities.
        route: dataRoute,
    },
    {
        path: '/', // Mounting at root of /api so /api/bookings works
        route: transactionRoute,
    },
    {
        path: '/admin',
        route: adminRoute,
    },
    {
        path: '/payments',
        route: paymentRoute,
    },
    {
        path: '/',
        route: contactRoute,
    }
];

defaultRoutes.forEach((route) => {
    router.use(route.path, route.route);
});

module.exports = router;
