# News Aggregator API

A Node.js and Express REST API for user authentication, personalized news, preferences, and saved articles. User accounts and read/favorite article state are stored in MongoDB. News articles are fetched from NewsAPI and cached in memory.

## Requirements

- Node.js 18 or later
- MongoDB, either local or hosted
- A NewsAPI API key

## Installation and setup

From the project directory:

```powershell
npm install
Copy-Item .env.example .env
```

Set the following values in `.env`:

```env
NEWS_API_KEY=your_newsapi_key
MONGODB_URI=mongodb://127.0.0.1:27017/news-aggregator
JWT_ACCESS_SECRET=replace_with_a_long_random_secret
JWT_REFRESH_SECRET=replace_with_a_different_long_random_secret
```

`MONGODB_URI` may instead point to a hosted MongoDB database. Keep `.env` private and do not commit real API keys, database credentials, or JWT secrets. The JWT secrets have development defaults, so set your own values before deploying.

Start the API:

```powershell
npm start
```

For development with automatic restarts:

```powershell
npm run dev
```

The server listens on port `3000` by default. Set `PORT` to use another port.

## Tests

Run the existing API tests with:

```powershell
npm run test
```

## Authentication

After logging in, send the access token on protected routes:

```http
Authorization: Bearer <token>
```

The login response contains the access token in `token`. The refresh token is set as an HttpOnly cookie; keep the cookie when calling the refresh endpoint.

## API

Base URL: `http://localhost:3000`

Unless noted otherwise, request and response bodies use JSON. Errors use this shape:

```json
{ "error": "A description of the error" }
```

### Authentication

#### `POST /register`

Register a user. Email must be valid; password must be at least six characters. `preferences` is optional.

```json
{
  "name": "Alex News",
  "email": "alex@example.com",
  "password": "securepass",
  "preferences": ["technology", "science"],
  "language": "en"
}
```

Allowed preferences: `business`, `comics`, `entertainment`, `games`, `general`, `health`, `movies`, `science`, `sports`, and `technology`.
`language` is optional and accepts NewsAPI language codes: `ar`, `de`, `en`, `es`, `fr`, `he`, `it`, `nl`, `no`, `pt`, `ru`, `sv`, `ud`, or `zh`.

#### `POST /login`

```json
{
  "email": "alex@example.com",
  "password": "securepass"
}
```

Returns the access token and public user details; sets the refresh-token cookie.

#### `POST /refresh-token`

Send the refresh-token cookie received at login. Returns the replacement access token in `token` and rotates the refresh-token cookie. A `refreshToken` or `refresh_token` JSON field is also accepted if cookie handling is unavailable.

### Preferences

All preference endpoints require an access token.

#### `GET /preferences`

Returns the signed-in user's category and language preferences. `language` is `null` when no language filter is set.

#### `PUT /preferences`

Replace the user's preferences:

```json
{ "preferences": ["technology", "games"], "language": "en" }
```

The language is optional and can be set to `null` to remove the language filter. `comics`, `games`, and `movies` map to NewsAPI's `entertainment` category.

The `/users/login`, `/users/refresh-token`, and `/users/preferences` paths remain available for compatibility.

### News

All news endpoints require an access token.

#### `GET /news`

Fetches articles based on the user's saved preferences. Query parameters:

- `q` — optional search query; overrides saved preferences.
- `from` — optional publication start date in `YYYY-MM-DD` format.
- `sortBy` — optional `relevancy`, `popularity`, or `publishedAt`; defaults to `popularity`.

Saved category and language preferences filter results through NewsAPI's source and article endpoints. An explicit `q` overrides saved categories while retaining the language filter. If the user has no preferences and does not provide `q`, the default query is `news`. Each returned article includes an `id` that can be used by the read/favorite endpoints.

Example:

```http
GET /news?q=climate%20change&from=2026-12-01&sortBy=publishedAt
```

#### `GET /news/search/:keyword`

Search news by a URL-encoded keyword, for example:

```http
GET /news/search/climate%20change
```

#### `POST /news/:id/read`

Mark an article as read. Use the article `id` returned by `GET /news`. If the article is still in the in-memory news cache, no body is needed. Otherwise, send the article:

```json
{ "article": { "id": "<id>", "title": "Headline", "url": "https://example.com/article" } }
```

#### `GET /news/read`

List the signed-in user's read articles.

#### `POST /news/:id/favorite`

Mark an article as a favorite. Uses the same ID and optional article body behavior as the read endpoint.

#### `GET /news/favorites`

List the signed-in user's favorite articles.

#### Legacy article routes

- `POST /news/read` with `{ "article": { "title": "...", "url": "https://..." } }`
- `DELETE /news/read` with `{ "url": "https://..." }`
- `GET /news/favourites`
- `POST /news/favourites` with `{ "article": { "title": "...", "url": "https://..." } }`
- `DELETE /news/favourites` with `{ "url": "https://..." }`

## News caching

News results are cached in memory for five minutes (up to 100 query entries). A background task refreshes up to five cached queries every four minutes while the server is running. The cache is process-local and clears when the server restarts.
