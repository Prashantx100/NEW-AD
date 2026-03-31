const express = require('express');
const validate = require('../middleware/validate');
const userValidation = require('../validations/user.validation');
const userController = require('../controllers/user.controller');
const auth = require('../middleware/auth');

const router = express.Router();

router.patch('/change-password', auth(), validate(userValidation.changePassword), userController.changePassword);
router.put('/profile', auth(), userController.updateProfile);

module.exports = router;
