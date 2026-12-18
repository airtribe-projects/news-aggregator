module.exports = {};
module.exports = (error, req, res, next) => {
    if (res.headersSent) return next(error);
    const statusCode = error.statusCode || 500;
    res.status(statusCode).json({
        error: error.message || 'Internal server error',
    });
};
