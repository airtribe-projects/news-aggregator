const express = require("express");
const router = express.Router();

const {
  signupUser,
  loginUser,
  getUserPreferences,
  updateUserPreferences,
} = require("./user.controller");

const {
  validateSignupBody,
  validateLoginBody,
  validatePreferencesBody,
} = require("./user.validator");
const { isAuthorized } = require("../../common/auth.middleware");

router.post("/signup", validateSignupBody, signupUser);
router.post("/login", validateLoginBody, loginUser);
router.get("/preferences", isAuthorized, getUserPreferences);
router.put(
  "/preferences",
  isAuthorized,
  validatePreferencesBody,
  updateUserPreferences,
);

module.exports = router;
