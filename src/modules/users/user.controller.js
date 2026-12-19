const userService = require("./user.service");
const asyncHandler = require("../../utils/asyncHandler");

const signupUser = asyncHandler(async (req, res) => {
  const user = req.body;
  const newUser = await userService.registerUser(user);
  res.status(200).json(newUser);
});

const loginUser = asyncHandler(async (req, res) => {
  const user = req.body;
  const token = await userService.loginUser(user);
  res.status(200).json({ token });
});

const getUserPreferences = asyncHandler(async (req, res) => {
  const email = req.decodedToken.email;
  const preferences = userService.getUserPreferences(email);
  res.status(200).json({ preferences });
});

const updateUserPreferences = asyncHandler(async (req, res) => {
  const email = req.decodedToken.email;
  const { preferences } = req.body;
  const updatedPreferences = userService.updateUserPreferences(
    email,
    preferences,
  );
  res.status(200).json({ preferences: updatedPreferences });
});

module.exports = {
  signupUser,
  loginUser,
  getUserPreferences,
  updateUserPreferences,
};
