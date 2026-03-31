const config = require('../config/config');

class ApiError extends Error {
    constructor(statusCode, message, isOperational = true, stack = '') {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}

const errorConverter = (err, req, res, next) => {
    let error = err;
    if (!(error instanceof ApiError)) {
        let statusCode = error.statusCode || 500;
        const message = error.message || 'Internal Server Error';
        // File validation / size errors should be 400
        if (err.code === 'LIMIT_FILE_SIZE' || (message && (message.includes('Only JPEG') || message.includes('Only PNG')))) {
            statusCode = 400;
        }
        error = new ApiError(statusCode, message, false, err.stack);
    }
    next(error);
};

const fs = require('fs');

const errorHandler = (err, req, res, next) => {
    let { statusCode, message } = err;
    fs.appendFileSync('error_dump.txt', `\n--- ERROR DUMP ---\nName: ${err.name}\nMessage: ${err.message}\nStack: ${err.stack}\nRaw JS: ${JSON.stringify(err, Object.getOwnPropertyNames(err))}\n`);
    if (config.env === 'production' && !err.isOperational) {
        statusCode = 500;
        message = 'Internal Server Error';
    }

    res.locals.errorMessage = err.message;

    const response = {
        code: statusCode,
        message,
        ...(config.env === 'development' && { stack: err.stack }),
    };

    if (config.env === 'development') {
    }

    res.status(statusCode).send(response);
};

module.exports = {
    ApiError,
    errorConverter,
    errorHandler,
};
