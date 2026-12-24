const AppError = require("../../utils/AppError");
const { newsApiKey } = require("../../config");
const {
  getCachedNewsForPreferences,
  setCachedNewsForPreferences,
} = require("./news.cache");

const GNEWS_BASE_URL = "https://gnews.io/api/v4";

const getNewsForPreferences = async (preferences) => {
  // Without an API key there is nothing to fetch
  if (!newsApiKey) {
    return [];
  }

  const params = new URLSearchParams({ lang: "en", apikey: newsApiKey });
  let endpoint = "top-headlines";

  // Search by the user's preferences, or fall back to top headlines
  if (Array.isArray(preferences) && preferences.length > 0) {
    params.set("q", preferences.join(" OR "));
    endpoint = "search";
  }

  const cachedResponse = await getCachedNewsForPreferences(preferences);
  if (cachedResponse) {
    return cachedResponse;
  }

  let response;
  try {
    response = await fetch(`${GNEWS_BASE_URL}/${endpoint}?${params}`);
  } catch (error) {
    throw new AppError(502, "Bad Gateway: News provider could not be reached");
  }

  if (!response.ok) {
    throw new AppError(
      502,
      `Bad Gateway: News provider responded with ${response.status}`,
    );
  }

  const { articles } = await response.json();
  await setCachedNewsForPreferences(preferences, articles);
  return articles;
};

module.exports = { getNewsForPreferences };
