const express = require("express");
const router = express.Router();

const { getPersonalizedNews } = require("../Controllers/newsController");

const authMiddleware = require("../Middleware/authMiddleware");

router.get("/", authMiddleware, getPersonalizedNews);

module.exports = router;