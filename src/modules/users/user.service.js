const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AppError = require("../../utils/AppError");
const { jwtSecret } = require("../../config");

const SALT_ROUNDS = 10;
const users = [];
let usersCounter = 0;

const registerUser = async (user) => {
  const { password, ...newUser } = user;

  const ix = users.findIndex((user) => user.email === newUser.email);

  if (ix !== -1) {
    throw new AppError(400, "Invalid Signup Body: User already exists");
  }

  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    usersCounter += 1;
    newUser.id = usersCounter;
    users.push({
      ...newUser,
      password: hashedPassword,
    });
    return newUser;
  } catch (error) {
    throw new AppError(500, "Internal Server Error: Unable to register user");
  }
};

const loginUser = async (user) => {
  const ix = users.findIndex((u) => u.email === user.email);

  if (ix === -1) {
    throw new AppError(404, "User not found");
  }

  const { password: hashedPassword, name, email } = users[ix];

  const isSamePassword = await bcrypt.compare(user.password, hashedPassword);

  if (!isSamePassword) {
    throw new AppError(401, "Invalid Login Body: Incorrect credentials");
  }

  const token = jwt.sign({ name, email }, jwtSecret, {
    expiresIn: "1h",
  });

  return token;
};

const getUserPreferences = (email) => {
  const ix = users.findIndex((u) => u.email === email);

  if (ix === -1) {
    throw new AppError(404, "User not found");
  }

  return users[ix].preferences ?? {};
};

const updateUserPreferences = (email, preferences) => {
  const ix = users.findIndex((u) => u.email === email);

  if (ix === -1) {
    throw new AppError(404, "User not found");
  }

  users[ix].preferences = preferences;

  return users[ix].preferences;
};

module.exports = {
  registerUser,
  loginUser,
  getUserPreferences,
  updateUserPreferences,
};
