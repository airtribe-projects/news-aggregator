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

    // Only our own HttpErrors and errors Express marks as client-safe (`expose`,
    // e.g. body-parser's 413) are trusted. Anything else gets a generic message.
    const trusted = err instanceof HttpError || (err.expose === true && status < 500);
    const body = { error: trusted ? err.message : 'Internal server error' };
    if (err instanceof HttpError && err.details) body.details = err.details;
    return res.status(trusted ? status : 500).json(body);
}

module.exports = { notFound, errorHandler };
