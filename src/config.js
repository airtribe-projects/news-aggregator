// Single place that reads environment variables, so every module gets the
// same values and dotenv is loaded before anything uses them.
require("dotenv").config({ quiet: true });

const isProduction = process.env.NODE_ENV === "production";

if (!process.env.JWT_SECRET_KEY) {
  if (isProduction) {
    throw new Error("JWT_SECRET_KEY must be set in production");
  }
  console.warn(
    "JWT_SECRET_KEY is not set; using an insecure development secret.",
  );
}

if (!process.env.NEWS_API_KEY) {
  console.warn("NEWS_API_KEY is not set; GET /news will return no articles.");
}

module.exports = {
  port: Number(process.env.PORT) || 6969,
  jwtSecret: process.env.JWT_SECRET_KEY || "dev-only-insecure-secret",
  newsApiKey: process.env.NEWS_API_KEY || "",
};
