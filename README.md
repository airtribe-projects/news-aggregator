# Personalized News Aggregator API

Users can sign up, log in, save their news preferences, and get news articles based on those preferences.

## What I Built

- User signup and login - Passwords are hashed with bcrypt, and login returns a JWT token.
- Protected routes A middleware checks the token before allowing access to preferences and news.
- User preferences Each user can save and update their favourite topics.
- News fetching Articles are fetched from the GNews API using `axios`, based on the user's preferences.
- Caching Results are cached for 10 minutes with `node-cache`, so repeated requests are faster and use less of the API quota.


## Project Structure

app.js
routes/         auth.js, preferences.js, news.js
controllers/    authController.js, preferencesController.js, newsController.js
middlewares/    auth.js, errorHandler.js
services/       newsService.js
data/           users.js 
test/           server.test.js
