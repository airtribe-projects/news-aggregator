const jwt = require("jsonwebtoken");
const { jwtSecret: JWT_SECRET_KEY } = require("../config");
const AppError = require("../utils/AppError");

const BEARER_JWT_REGEX =
  /^Bearer ([A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+)$/;

const isAuthorized = (req, res, next) => {
  const authHeader = req.headers.authorization ?? "";
  const jwtMatchResult = authHeader.match(BEARER_JWT_REGEX);

  if (jwtMatchResult === null) {
    throw new AppError(401, "Invalid Token: User is not logged in");
  }

  const token = jwtMatchResult[1];

  try {
    req.decodedToken = jwt.verify(token, JWT_SECRET_KEY);
  } catch (error) {
    throw new AppError(401, "Invalid Token: User is not logged in");
  }
  next();
};

module.exports = { isAuthorized };
