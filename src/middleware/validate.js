// Runs a validator against req.body (or req.query) and responds 400 with every
// problem found. On success the cleaned input is merged into req.validated,
// so several validators (e.g. route params + query) can run on one request.
function validate(validator, source = 'body') {
    return (req, res, next) => {
        const { errors, value } = validator(req[source]);
        if (errors.length) {
            return res.status(400).json({ error: 'Validation failed', details: errors });
        }
        req.validated = { ...req.validated, ...value };
        return next();
    };
}

module.exports = validate;
