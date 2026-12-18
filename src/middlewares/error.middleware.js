module.exports = (error, req, res, next) => {
    if (res.headersSent) return next(error);

    const candidateStatus = error.statusCode || error.status;
    const statusCode = Number.isInteger(candidateStatus)
        && candidateStatus >= 400
        && candidateStatus <= 599
        ? candidateStatus
        : 500;
    let message = statusCode >= 500 ? 'Internal server error' : error.message;

    if (error.type === 'entity.parse.failed') {
        message = 'Invalid JSON request body';
    } else if (error.type === 'entity.too.large') {
        message = 'Request body is too large';
    }

    res.status(statusCode).json({
        error: message || 'Request could not be processed',
    });
};
