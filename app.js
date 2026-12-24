const userRoutes = require("./src/modules/users/user.routes");
const newsRoutes = require("./src/modules/news/news.routes");
const errorHandler = require("./src/common/error.middleware");
const AppError = require("./src/utils/AppError");

const express = require("express");
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("Welcome to Project 2: News Aggregator API");
});

app.use("/users", userRoutes);
app.use("/news", newsRoutes);

// If a route hasn't matched yet, we throw a 404 error
// to be handled by the error handler middleware
app.use((req, res) => {
  throw new AppError(
    404,
    "Not Found: The requested resource could not be found",
  );
});

// If a route throws an error, this middleware will catch it
// and send a response to the client
app.use(errorHandler);

// The server is started in server.js, so tests can import
// the app without binding a port
module.exports = app;
