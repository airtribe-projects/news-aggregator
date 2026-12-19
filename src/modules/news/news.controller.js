const newsService = require("./news.service");
const userService = require("../users/user.service");
const asyncHandler = require("../../utils/asyncHandler");

const getNews = asyncHandler(async (req, res) => {
  const email = req.decodedToken.email;
  const preferences = userService.getUserPreferences(email);
  const news = await newsService.getNewsForPreferences(preferences);
  res.status(200).json({ news });
});

module.exports = { getNews };
