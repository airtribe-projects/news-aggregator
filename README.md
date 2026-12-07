# News Aggregator API

A REST API, built with Node.js and Express, that lets users sign up, choose the news topics they care about, and get articles matching those topics from [NewsAPI](https://newsapi.org).

Features:

- **Sign-up and login.** Passwords are hashed with bcrypt, and logging in returns a JWT.
- **News preferences.** Each user keeps a list of topics, such as `technology` or `sports`.
- **Personalised news feed and keyword search,** both from NewsAPI.
- **Caching.** Results are reused for 10 minutes, so repeat requests don't call NewsAPI again.
- **Background refresh.** Results people have requested recently are updated periodically.
- **Read and favorite lists** for each user.
- **Input validation.** Invalid requests get JSON errors that list every problem.

> **Storage note:** all data (users, preferences, read and favorite lists, cache) is kept in memory and is lost when the server restarts.

---

## Getting started

### Requirements

- Node.js 18 or later
- A free NewsAPI key from <https://newsapi.org/register>. This is optional: without a key the API still runs, but news endpoints return empty lists with a warning.

### Install and run

```bash
git clone <repository-url>
cd news-aggregator
npm install
cp .env.example .env      # on Windows PowerShell: Copy-Item .env.example .env
# open .env and set NEWS_API_KEY (and JWT_SECRET)
npm start
```

The server starts on `http://localhost:3000`.

### Run the tests

```bash
npm test
```

The tests don't need a NewsAPI key.

### Configuration

All settings go in `.env`, which git ignores. Only `NEWS_API_KEY` is needed for real news; everything else has a default.

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `JWT_SECRET` | development value | Secret used to sign login tokens. **Set this to a long random string.** |
| `JWT_EXPIRES_IN` | `1h` | How long a login token stays valid |
| `NEWS_API_KEY` | none | Your NewsAPI key |
| `NEWS_LANGUAGE` | `en` | Language of returned articles (2-letter code) |
| `NEWS_CACHE_TTL_MS` | `600000` (10 min) | How long fetched news is reused before NewsAPI is called again |
| `NEWS_REFRESH_INTERVAL_MS` | `3600000` (1 h) | How often the background refresh runs. `0` turns it off. |
| `NEWS_REFRESH_ACTIVE_WITHIN_MS` | `7200000` (2 h) | Only results requested within this window are refreshed |
| `NEWS_REFRESH_MAX_ENTRIES` | `3` | Maximum results refreshed per run |

The refresh defaults use at most 72 NewsAPI calls a day, which leaves room for live requests within the free plan's limit of 100 a day. The free plan also only accepts requests from `localhost`.

---

## API reference

All requests and responses use JSON. Endpoints marked 🔒 need a login token in this header:

```
Authorization: Bearer <token>
```

You get a token from `POST /users/login`. Tokens expire after 1 hour by default.

### Endpoint summary

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/users/signup` | | Create an account (`/users/register` also works) |
| POST | `/users/login` | | Log in and get a token |
| GET | `/users/preferences` | 🔒 | Get your news preferences |
| PUT | `/users/preferences` | 🔒 | Replace your news preferences |
| GET | `/news` | 🔒 | News matching your preferences |
| GET | `/news/search/:keyword` | 🔒 | Search news by keyword |
| POST | `/news/:id/read` | 🔒 | Mark an article as read |
| DELETE | `/news/:id/read` | 🔒 | Remove an article from your read list |
| GET | `/news/read` | 🔒 | List your read articles |
| POST | `/news/:id/favorite` | 🔒 | Add an article to your favorites |
| DELETE | `/news/:id/favorite` | 🔒 | Remove an article from your favorites |
| GET | `/news/favorites` | 🔒 | List your favorite articles |

---

### POST `/users/signup`

Creates an account.

**Request body**

| Field | Required | Rules |
|---|---|---|
| `name` | yes | text, up to 100 characters |
| `email` | yes | valid email address, up to 254 characters. Stored in lowercase. |
| `password` | yes | 8–72 bytes, with at least one letter and one number |
| `preferences` | no | list of topics; see [preference rules](#preference-rules) |

```json
{
  "name": "Clark Kent",
  "email": "clark@superman.com",
  "password": "Krypt()n8",
  "preferences": ["movies", "comics"]
}
```

**Response `200`**

```json
{
  "message": "User registered successfully",
  "user": { "id": 1, "name": "Clark Kent", "email": "clark@superman.com", "preferences": ["movies", "comics"] }
}
```

**Errors:** `400` invalid input · `409` an account with this email already exists

---

### POST `/users/login`

**Request body**

```json
{ "email": "clark@superman.com", "password": "Krypt()n8" }
```

**Response `200`**

```json
{ "message": "Login successful", "token": "eyJhbGciOiJIUzI1NiIs..." }
```

**Errors:** `400` email or password missing or not text · `401` wrong email or password. Both cases get the same message, so the response doesn't reveal whether an email is registered.

---

### GET `/users/preferences` 🔒

**Response `200`**

```json
{ "preferences": ["movies", "comics"] }
```

### PUT `/users/preferences` 🔒

Replaces your whole preference list.

**Request body**

```json
{ "preferences": ["technology", "Sports", "machine learning"] }
```

**Response `200`**

```json
{ "message": "Preferences updated", "preferences": ["technology", "sports", "machine learning"] }
```

#### Preference rules

- A list of at most 20 topics. An empty list is allowed.
- Each topic is 1–50 characters of letters, numbers, spaces and hyphens.
- Topics are trimmed and lowercased, and duplicates are removed.

---

### GET `/news` 🔒

Returns the newest articles matching **any** of your preferences. If you have no preferences, it returns general top headlines.

**Query parameters**

| Name | Default | Rules |
|---|---|---|
| `page` | `1` | positive whole number |
| `pageSize` | `20` | 1–100 |

**Response `200`**

```json
{
  "preferences": ["movies", "comics"],
  "page": 1,
  "pageSize": 20,
  "totalResults": 342,
  "cached": true,
  "fetchedAt": "2026-12-07T10:15:00.000Z",
  "news": [
    {
      "id": "3f2a9c1b7e5d4a60",
      "title": "Article title",
      "description": "Short summary",
      "url": "https://example.com/article",
      "imageUrl": "https://example.com/image.jpg",
      "source": "Example News",
      "author": "Jane Doe",
      "publishedAt": "2026-12-07T09:30:00Z"
    }
  ]
}
```

| Field | Meaning |
|---|---|
| `cached` | `true` if the articles came from the cache, without a new NewsAPI call |
| `fetchedAt` | When the articles were fetched from NewsAPI |
| `stale` | Only present (`true`) when NewsAPI is unavailable and older cached articles are shown instead |
| `warning` | Only present when something limited the result: no API key is set (`news` is then empty), or the articles shown are stale |
| `id` | Use it with the read and favorite endpoints |

**Errors**

| Status | When |
|---|---|
| `400` | invalid `page` or `pageSize` |
| `502` | NewsAPI rejected the API key, returned an error, or couldn't be reached |
| `503` | NewsAPI rate limit reached |
| `504` | NewsAPI didn't respond within 8 seconds |

---

### GET `/news/search/:keyword` 🔒

Searches all articles for a keyword or phrase, most relevant first. Results are cached the same way as `/news`.

```
GET /news/search/machine%20learning?page=1&pageSize=10
```

- `keyword` is 1–100 characters of letters, numbers, spaces and hyphens.
- `page` and `pageSize` work the same as for `/news`.

**Response `200`:** same shape as `/news`, with `"keyword": "machine learning"` in place of `preferences`.

**Errors:** same as `/news`, plus `400` for an invalid keyword.

---

### Read and favorite articles 🔒

Use an article `id` from a `/news` or `/news/search` response. Each user has their own lists.

#### POST `/news/:id/read` and POST `/news/:id/favorite`

| Status | When |
|---|---|
| `201` | The article was added |
| `200` | The article was already in the list (nothing changes) |
| `400` | `id` isn't a valid article id |
| `404` | Unknown article (fetch it through `/news` or a search first) |

```json
{ "message": "Article added to favorites", "article": { "id": "3f2a9c1b7e5d4a60", "title": "..." } }
```

#### DELETE `/news/:id/read` and DELETE `/news/:id/favorite`

| Status | When |
|---|---|
| `200` | The article was removed |
| `404` | The article wasn't in the list |

#### GET `/news/read` and GET `/news/favorites`

Newest first. Each article includes `readAt` or `favoritedAt`.

```json
{
  "count": 1,
  "articles": [
    { "id": "3f2a9c1b7e5d4a60", "title": "...", "url": "...", "favoritedAt": "2026-12-07T10:20:00.000Z" }
  ]
}
```

---

### Errors

Every error response is JSON with an `error` message:

```json
{ "error": "Invalid token" }
```

Validation errors (`400`) also list each problem by field:

```json
{
  "error": "Validation failed",
  "details": [
    { "field": "email", "message": "email must be a valid email address" },
    { "field": "preferences[2]", "message": "must not be empty" }
  ]
}
```

| Status | When |
|---|---|
| `400` | Invalid input, or malformed JSON |
| `401` | Missing, malformed, invalid or expired token on a 🔒 endpoint (these responses carry a `WWW-Authenticate: Bearer` header), or wrong email/password at login |
| `404` | Unknown route or resource |
| `409` | Email already registered |
| `413` | Request body over 100 KB |
| `500` | Unexpected server error. Details are logged on the server, never returned. |

---

## Trying it with curl

```bash
# 1. Sign up
curl -X POST http://localhost:3000/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Clark Kent","email":"clark@superman.com","password":"Krypt()n8","preferences":["technology"]}'

# 2. Log in and keep the token
TOKEN=$(curl -s -X POST http://localhost:3000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"clark@superman.com","password":"Krypt()n8"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')

# 3. Update preferences and get news
curl -X PUT http://localhost:3000/users/preferences -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" -d '{"preferences":["technology","space"]}'
curl http://localhost:3000/news -H "Authorization: Bearer $TOKEN"

# 4. Search, then favorite a result (replace <id> with an "id" from the response)
curl http://localhost:3000/news/search/ai -H "Authorization: Bearer $TOKEN"
curl -X POST http://localhost:3000/news/<id>/favorite -H "Authorization: Bearer $TOKEN"
curl http://localhost:3000/news/favorites -H "Authorization: Bearer $TOKEN"
```

The quoting above works in bash and Git Bash. For Windows, Postman is easier: set the token on the **Authorization** tab, with type **Bearer Token**.

---

## Project structure

```
app.js                      Express app: routes, 404 and error handlers, server start
src/
  config.js                 Settings read from .env, with defaults
  routes/                   URL → middleware → controller wiring
  controllers/              Request handlers (auth, preferences, news)
  middleware/
    auth.js                 Checks the JWT and sets req.user
    validate.js             Runs a validator; responds 400 with every problem found
  validation/validators.js  Input rules for every endpoint
  services/
    newsService.js          NewsAPI calls (axios), error translation, caching
    cache.js                In-memory cache with expiry and stale fallback
    newsScheduler.js        Background cache refresh
  models/
    userStore.js            Users, preferences, read and favorite lists (in memory)
    articleStore.js         Articles seen so far, looked up by id
test/server.test.js         API tests (tap + supertest)
```
