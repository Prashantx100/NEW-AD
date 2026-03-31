const password = (value, helpers) => {
  if (value.length < 8) {
    return helpers.message('password must be at least 8 characters');
  }
  if (value.length > 128) {
    return helpers.message('password must be at most 128 characters');
  }
  if (!value.match(/\d/)) {
    return helpers.message('password must contain at least 1 number');
  }
  if (!value.match(/[a-z]/)) {
    return helpers.message('password must contain at least 1 lowercase letter');
  }
  if (!value.match(/[A-Z]/)) {
    return helpers.message('password must contain at least 1 uppercase letter');
  }
  if (!value.match(/[^a-zA-Z\d]/)) {
    return helpers.message('password must contain at least 1 special character');
  }
  return value;
};

module.exports = {
  password,
};
