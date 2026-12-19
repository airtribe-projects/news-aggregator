const jwt = require("jsonwebtoken");
const { jwtSecret: JWT_SECRET_KEY } = require("../config");
const AppError = require("../utils/AppError");

const isAuthorized = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    throw new AppError(401, "Empty Token: User is not logged in");
  }

  try {
    req.decodedToken = jwt.verify(token, JWT_SECRET_KEY);
  } catch (error) {
    throw new AppError(401, "Invalid Token: User is not logged in");
  }
  next();
};

module.exports = { isAuthorized };
