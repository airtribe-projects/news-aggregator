const HttpError = require('../utils/HttpError');

function notFound(req, res, next) {
    next(new HttpError(404, `Route ${req.method} ${req.originalUrl} not found`));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    // Malformed JSON body from express.json()
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Malformed JSON body' });
    }

    const status = err.status || 500;
    if (status >= 500) console.error(err);

    // Never leak internals of unexpected errors; HttpErrors carry safe messages.
    const message = err instanceof HttpError || status < 500 ? err.message : 'Internal server error';
    const body = { error: message };
    if (err.details) body.details = err.details;
    return res.status(status).json(body);
}

module.exports = { notFound, errorHandler };
