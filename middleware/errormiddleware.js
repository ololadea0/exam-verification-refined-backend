const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const statusCode =
        err.code === 11000
            ? 409
            : err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);

    res.status(statusCode);
    res.json({
        message: err.code === 11000 ? "Duplicate record" : err.message,
        stack: process.env.NODE_ENV === 'production' ? null : err.stack
    });
};

export default errorHandler;
