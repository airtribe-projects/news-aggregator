const AppError = require("../../utils/AppError");
const { newsApiKey } = require("../../config");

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

  const data = await response.json();
  return data.articles;
};

module.exports = { getNewsForPreferences };
