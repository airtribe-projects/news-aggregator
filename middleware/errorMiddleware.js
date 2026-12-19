
const errorMiddleware = (error, req, res, next) => {
    console.error('Error:', error);

    if (res.headersSent) {
        return next(error);
    }

    // MongoDB duplicate key error
    if (error.code === 11000) {
        return res.status(409).json({
            success: false,
            message: 'Resource already exists'
        });
    }

    // Invalid MongoDB ObjectId
    if (error.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: 'Invalid resource ID'
        });
    }

    // Mongoose validation error
    if (error.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: 'Database validation failed',
            errors: Object.values(error.errors).map(
                item => item.message
            )
        });
    }

    // External API errors
    if (error.name === 'NewsAPIError') {
        return res.status(error.statusCode || 502).json({
            success: false,
            message: 'Unable to fetch news from external provider'
        });
    }

    return res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
};

module.exports = errorMiddleware;
