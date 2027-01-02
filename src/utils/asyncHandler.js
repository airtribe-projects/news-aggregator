// Forwards errors from sync or async handlers to Express's error middleware.
module.exports = (fn) => (req, res, next) => {
    Promise.resolve()
        .then(() => fn(req, res, next))
        .catch(next);
};
