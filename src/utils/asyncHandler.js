// Express 4 does not catch errors from async route handlers: a rejected
// promise never reaches the error handler and the request hangs. This
// wrapper forwards the rejection to next() so it does.
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

module.exports = asyncHandler;
