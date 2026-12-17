# News Aggregator API

A REST API built with Node.js, Express and MongoDB that serves personalised news. Users sign up, set their news preferences (topics), and get articles from [NewsAPI](https://newsapi.org) that match those topics. They can also mark articles as read or favourite and search for news by keyword.

## Features

- **Authentication**: sign up and log in with JWT tokens (valid for 24 hours). Passwords are hashed with bcrypt.
- **Preferences**: each user keeps a list of topics that drives their news feed.
- **Personalised news**: articles from NewsAPI that match the user's preferences. Every article has a stable `id` derived from its URL.
- **Read and favourite lists**: mark articles as read or favourite and list them later.
- **Search**: find news by keyword.
- **Caching**: NewsAPI responses are cached in memory (15 minutes by default) to keep responses fast and save API quota.
- **Background refresh**: feeds that users requested recently are re-fetched every 5 minutes, so cached news stays current. This simulates a real-time aggregator.

## Tech stack

Node.js (18 or later), Express, MongoDB with Mongoose, JSON Web Tokens, bcrypt, axios. Tests use tap and supertest.

## Project structure

```
app.js                      Express app, MongoDB connection, server start
routes/                     Route definitions (users, news)
controllers/                Request logic (users, news, NewsAPI calls)
models/usersModel.js        User schema (preferences, read and favourite article ids)
middlewares/verifyToken.js  JWT authentication middleware
utils/cache.js              In-memory cache with TTL and entry limit
utils/newsRefresher.js      Background job that refreshes cached feeds
utils/hashPassword.js       Password hashing
test/server.test.js         API tests
```

## Installation

1. Install Node.js 18 or later and have a MongoDB instance you can connect to (local or MongoDB Atlas).
2. Get an API key from [newsapi.org](https://newsapi.org).
3. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project root:

   ```
   MONGODB_URL=mongodb://localhost:27017/news-aggregator
   SECRET_KEY=any-long-random-string
   NEWS_API_KEY=your-newsapi-key
   ```

5. Start the server:

   ```bash
   node app.js
   ```

   The server listens on port `3000`.

### Environment variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `MONGODB_URL` | Yes | | MongoDB connection string. |
| `SECRET_KEY` | Yes | | Secret used to sign JWT tokens. |
| `NEWS_API_KEY` | Yes | | NewsAPI key. |
| `NEWS_CACHE_TTL_MS` | No | `900000` (15 min) | How long a cached news response stays valid. |
| `NEWS_CACHE_MAX_ENTRIES` | No | `500` | Maximum number of cached responses. The oldest is removed when full. |
| `NEWS_REFRESH_INTERVAL_MS` | No | `300000` (5 min) | How often active feeds are refreshed. Keep it below `NEWS_CACHE_TTL_MS`. |
| `NEWS_FEED_IDLE_MS` | No | `3600000` (1 hour) | A feed stops being refreshed when no one has requested it for this long. |

## Running tests

```bash
npm run test
```

The tests use the database in `MONGODB_URL` and call the real NewsAPI, so `.env` must be set up.

> **Note:** `npm run test` does not work while the app server is running. The tests load `app.js`, which starts its own server on port `3000`; if `node app.js` is already using that port, the test run fails. Stop the running server before running the tests.

## API documentation

Base URL: `http://localhost:3000`

All endpoints except register and login need a token from `POST /users/login`, sent in the `Authorization` header:

```
Authorization: Bearer <token>
```

A missing or invalid token returns `401`:

```json
{ "success": false, "error": "Invalid Token" }
```

### Users

#### `POST /users/register`

Create a user.

Request body:

```json
{
  "name": "Clark Kent",
  "email": "clark@superman.com",
  "password": "Krypt()n8",
  "preferences": ["movies", "comics"]
}
```

`name`, `email` and `password` are required. The email must be valid and unique, and the password must be at least 8 characters. `preferences` is optional.

- `200`: `{ "success": true }`
- `400`: `{ "success": false, "error": ... }` (validation failed or email already registered)

#### `POST /users/login`

Log in and get a token.

Request body:

```json
{ "email": "clark@superman.com", "password": "Krypt()n8" }
```

- `200`: `{ "success": true, "token": "<jwt>" }`
- `401`: `{ "success": false, "error": "User not found" }` or `"Invalid Password"`

#### `GET /users/preferences`

Get the user's news preferences. Requires a token.

- `200`: `{ "success": true, "preferences": ["movies", "comics"] }`

#### `PUT /users/preferences`

Replace the user's news preferences. Requires a token.

Request body:

```json
{ "preferences": ["movies", "comics", "games"] }
```

- `200`: `{ "success": true }`

### News

Every news endpoint returns articles in this shape:

```json
{
  "news": [
    {
      "id": "3f1c9a0b7e2d4c5a6b8e9f01",
      "source": { "id": null, "name": "Example News" },
      "author": "Jane Doe",
      "title": "Article title",
      "description": "Short summary",
      "url": "https://example.com/article",
      "urlToImage": "https://example.com/image.jpg",
      "publishedAt": "2026-12-17T10:00:00Z",
      "content": "Article text..."
    }
  ]
}
```

`id` is generated by this API from the article URL. The same article keeps the same `id` across requests, and that `id` is what the read and favourite endpoints use.

If NewsAPI or the database fails, news endpoints return `500` with `{ "error": "Internal server error" }`.

#### `GET /news`

Get news that matches the user's preferences. Requires a token.

- `200`: `{ "news": [ ...articles ] }`

#### `GET /news/search/:keyword`

Search news by keyword. Requires a token.

Example: `GET /news/search/bitcoin`

- `200`: `{ "news": [ ...articles ] }`

#### `POST /news/:id/read`

Mark an article as read. `:id` is the article's `id` from a news response. Requires a token.

- `200`: `{ "message": "Article marked as read successfully" }`
- `400`: `{ "message": "Article already marked as read" }`

#### `POST /news/:id/favorite`

Mark an article as a favourite. Requires a token.

- `200`: `{ "message": "Article marked as favorite successfully" }`
- `400`: `{ "message": "Article already marked as favorite" }`

Any action other than `read` or `favorite` returns `400` with `{ "message": "Invalid action - <action>" }`.

#### `GET /news/read`

Get the articles the user marked as read. Requires a token.

- `200`: `{ "news": [ ...articles ] }`

#### `GET /news/favorites`

Get the user's favourite articles. Requires a token.

- `200`: `{ "news": [ ...articles ] }`

Any list other than `read` or `favorites` returns `404` with `{ "error": "Invalid list - <list>" }`.

> **Limitation:** only article ids are stored, and NewsAPI has no lookup by id. The read and favourite lists are built by matching the saved ids against the user's current news feed. An article that is no longer in that feed (because NewsAPI stopped returning it, or the user changed their preferences) is left out of these lists.

## Caching and background refresh

- News responses are cached in memory, keyed by the set of preferences (or search keyword), so users with the same topics share one cached response.
- Every feed requested through `GET /news`, the search endpoint, or the read and favourite lists is tracked as active. A background job re-fetches active feeds every `NEWS_REFRESH_INTERVAL_MS` and updates the cache, so most requests are served from fresh cached data without waiting for NewsAPI.
- A feed that no one has requested for `NEWS_FEED_IDLE_MS` is no longer refreshed.
- The cache and the list of active feeds live in memory: they are empty after a restart and are not shared between server instances.
