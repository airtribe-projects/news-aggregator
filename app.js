require("dotenv").config();

const express = require("express");
const connectDB = require("./Config/db");

const userRoutes = require("./routes/userRoutes");
const newsRoutes = require("./routes/newsRoute");

const app = express();

app.use(express.json());

// Start database connection when the app is imported.
// This also allows the existing Supertest file to use the app.
const dbConnection = connectDB();

dbConnection.catch((error) => {
  console.error("Database startup failed:", error.message);
});

app.locals.dbConnection = dbConnection;

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "News Aggregator API is running.",
  });
});

// Routes
app.use("/users", userRoutes);
app.use("/news", newsRoutes);

// Handle unknown routes
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found.",
  });
});

// Handle malformed JSON
app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      message: "Invalid JSON request body.",
    });
  }

  next(error);
});

module.exports = app;