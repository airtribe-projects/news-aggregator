const http = require("http");

// Express calls a four-argument middleware only when an
// error has been passed along, either thrown or sent with
// next(err)

// Rule for error responses:
// 4xx - Client Errors -> Send appropriate message to the client
// 5xx - Server Errors -> Log the error and send a generic message to the client
// Why generic message for 5xx errors? Because we don't want to expose internal
// server details to the client, which could be exploited by malicious users.
// Instead, we log the error on the server side for debugging purposes and send
// a generic message to the client.

// Rule for error logging:
// 4xx - Client Errors -> Do not log these errors, as they are expected to occur
// 5xx - Server Errors -> Log these errors to the console for debugging purposes
// Log the full error object for 5xx errors, as it may contain useful information
// for debugging.
const errorHandler = (err, req, res, next) => {
  const statusCode = err.status ?? 500;
  const message =
    statusCode >= 400 && statusCode < 500
      ? err.message
      : "Internal Server Error";

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    type: http.STATUS_CODES[statusCode],
    message,
  });
};

module.exports = errorHandler;
