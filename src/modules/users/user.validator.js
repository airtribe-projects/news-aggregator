const AppError = require("../../utils/AppError");

const VALID_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateSignupBody = (req, res, next) => {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== "string" || name.trim().length === 0) {
    throw new AppError(400, "Invalid Signup Body: Name is required");
  }

  if (
    typeof email !== "string" ||
    email.trim().length === 0 ||
    VALID_EMAIL_REGEX.test(email) === false
  ) {
    throw new AppError(400, "Invalid Signup Body: Email is required");
  }

  if (typeof password !== "string" || password.trim().length <= 6) {
    throw new AppError(
      400,
      "Invalid Signup Body: Password must be longer than 6 characters",
    );
  }

  return next();
};

const validateLoginBody = (req, res, next) => {
  const { email, password } = req.body ?? {};

  if (
    typeof email !== "string" ||
    email.trim().length === 0 ||
    VALID_EMAIL_REGEX.test(email) === false
  ) {
    throw new AppError(400, "Invalid Login Body: Email is required");
  }

  if (typeof password !== "string" || password.trim().length <= 6) {
    throw new AppError(
      400,
      "Invalid Login Body: Password must be longer than 6 characters",
    );
  }

  return next();
};

const validatePreferencesBody = (req, res, next) => {
  const { preferences } = req.body ?? {};

  if (!Array.isArray(preferences) || preferences.length === 0) {
    throw new AppError(
      400,
      "Invalid Preferences Body: Preferences must be a non-empty array",
    );
  }

  const hasInvalidPreference = preferences.some(
    (preference) =>
      typeof preference !== "string" || preference.trim().length === 0,
  );

  if (hasInvalidPreference) {
    throw new AppError(
      400,
      "Invalid Preferences Body: Each preference must be a non-empty string",
    );
  }

  return next();
};

module.exports = {
  validateSignupBody,
  validateLoginBody,
  validatePreferencesBody,
};
