const axios = require("axios");
const User = require("../Models/UserModel");
const newsCache = require("../utils/newsCache");

const getPersonalizedNews = async (req, res) => {
  try {
    // Get authenticated user
    const user = await User.findById(req.userId).select("preferences");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Check user preferences
    const preferences = user.preferences || [];

    if (preferences.length === 0) {
      return res.status(400).json({
        message: "Please add your news preferences first.",
      });
    }

    if (!process.env.NEWS_API_KEY) {
      return res.status(500).json({
        message: "News API key is not configured.",
      });
    }

    // Create search query
    const searchQuery = preferences
      .map((item) => item.trim())
      .filter(Boolean)
      .join(" OR ");

    // Create unique cache key
    const cacheKey = `news:${[...preferences]
      .map((item) => item.trim().toLowerCase())
      .filter(Boolean)
      .sort()
      .join("|")}`;

    // Return cached news if available
    const cachedNews = newsCache.get(cacheKey);

    if (cachedNews) {
      return res.status(200).json({
        message: "News fetched successfully.",
        cached: true,
        news: cachedNews,
      });
    }

    // Fetch news from NewsAPI
    const response = await axios.get("https://newsapi.org/v2/everything", {
      params: {
        q: searchQuery,
        language: "en",
        sortBy: "publishedAt",
        pageSize: 20,
      },
      headers: {
        "X-Api-Key": process.env.NEWS_API_KEY,
      },
      timeout: 10000,
    });

    if (response.data.status !== "ok") {
      return res.status(502).json({
        message: "Unable to fetch news.",
      });
    }

    // Select useful article fields
    const articles = (response.data.articles || []).map((article) => ({
      source: article.source?.name || null,
      author: article.author || null,
      title: article.title,
      description: article.description,
      url: article.url,
      image: article.urlToImage,
      publishedAt: article.publishedAt,
    }));

    // Save successful response in cache
    newsCache.set(cacheKey, articles);

    return res.status(200).json({
      message: "News fetched successfully.",
      cached: false,
      news: articles,
    });
  } catch (error) {
    console.error("News Fetch Error:", error.response?.data || error.message);

    if (error.code === "ECONNABORTED") {
      return res.status(504).json({
        message: "News API request timed out.",
      });
    }

    if (error.response) {
      return res.status(502).json({
        message: "External news service is currently unavailable.",
      });
    }

    return res.status(500).json({
      message: "Server error while fetching news.",
    });
  }
};

module.exports = {
  getPersonalizedNews,
};
