const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { userService } = require('../services');

const changePassword = catchAsync(async (req, res) => {
  const result = await userService.changePassword(req.user.sub, req.body.currentPassword, req.body.newPassword);
  res.send(result);
});

const updateProfile = catchAsync(async (req, res) => {
  const result = await userService.updateProfile(req.user.sub, req.body);
  res.send({ success: true, message: 'Profile updated successfully', user: result });
});

module.exports = {
  changePassword,
  updateProfile,
};
