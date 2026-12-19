const AppError = require("../utils/AppError");
const http = require("http");

// Express calls a four-argument middleware only when an
// error has been passed along, either thrown or sent with
// next(err)
const errorHandler = (err, req, res, next) => {
  if (!(err instanceof AppError && err.status > 400 && err.status < 500)) {
    console.error(err.message);
  }

  res.status(err.status ?? 500).json({
    type: http.STATUS_CODES[err.status ?? 500],
    message: err.message ?? "Internal Server Error",
  });
};

module.exports = errorHandler;
