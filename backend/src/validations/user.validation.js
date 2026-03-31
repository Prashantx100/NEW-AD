const Joi = require('joi');
const { password } = require('./custom.validation');

const changePassword = {
  body: Joi.object().keys({
    currentPassword: Joi.string().required(),
    newPassword: Joi.string().required().custom(password),
    confirmNewPassword: Joi.string().required().valid(Joi.ref('newPassword')).messages({
      'any.only': 'confirmNewPassword must match newPassword',
    }),
  }),
};

module.exports = {
  changePassword,
};
