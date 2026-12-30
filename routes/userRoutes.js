const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  getUserPreferences,
  updateUserPreferences,
} = require("../Controllers/userController");

const authMiddleware = require("../Middleware/authMiddleware");

router.post("/signup", registerUser);
router.post("/login", loginUser);

router.get("/preferences", authMiddleware, getUserPreferences);
router.put("/preferences", authMiddleware, updateUserPreferences);

module.exports = router;