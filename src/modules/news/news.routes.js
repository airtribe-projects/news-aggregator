const express = require("express");
const router = express.Router();

const { getNews } = require("./news.controller");
const { isAuthorized } = require("../../common/auth.middleware");

router.get("/", isAuthorized, getNews);

module.exports = router;
