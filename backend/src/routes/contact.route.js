const express = require('express');
const catchAsync = require('../utils/catchAsync');
const emailService = require('../services/email.service');
const httpStatus = require('http-status');

const router = express.Router();

router.post('/contact', catchAsync(async (req, res) => {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
        return res.status(httpStatus.BAD_REQUEST).json({ success: false, message: 'Name, email, and message are required.' });
    }
    await emailService.sendContactInquiry({ name: name.trim(), email: email.trim(), message: message.trim() });
    res.json({ success: true, message: 'Your inquiry has been sent. We will get back to you soon!' });
}));

module.exports = router;
