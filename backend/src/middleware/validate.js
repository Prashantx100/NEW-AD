const Joi = require('joi');

const validate = (schema) => (req, res, next) => {
    const validSchema = Object.keys(schema).reduce((acc, key) => {
        if (['params', 'query', 'body'].includes(key)) acc[key] = schema[key];
        return acc;
    }, {});
    const object = Object.keys(validSchema).reduce((acc, key) => {
        acc[key] = req[key];
        return acc;
    }, {});
    const { value, error } = Joi.object(validSchema).validate(object, { abortEarly: false });
    if (error) {
        const errorMessages = error.details.map((d) => d.message.replace(/"/g, '')).join(', ');
        return res.status(400).json({ success: false, message: errorMessages, code: 400 });
    }
    Object.assign(req, value);
    return next();
};

module.exports = validate;
