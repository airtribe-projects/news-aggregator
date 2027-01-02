# News Aggregator API

A REST API for a personalized news feed, built with Express, bcrypt and JWT. News comes from [GNews](https://gnews.io). Data is stored in memory, so it resets when the server restarts.

## Setup

```bash
npm install
cp .env.example .env   # set JWT_SECRET and GNEWS_API_KEY
npm start              # or: npm run dev (auto-reload)
npm test
```

Without `GNEWS_API_KEY`, `/news` still returns `200` with an empty list and a `warning` field.

## Endpoints

Routes marked 🔒 need the header `Authorization: Bearer <token>`. The `/users/*` routes also work without the prefix (`/register`, `/login`, `/preferences`), and `/register` is an alias for `/signup`.

| Method | Path | Description |
| --- | --- | --- |
| POST | `/users/signup` | Register: `{ name, email, password, preferences? }` |
| POST | `/users/login` | `{ email, password }`, returns `{ token }` |
| GET 🔒 | `/users/preferences` | Get preferences |
| PUT 🔒 | `/users/preferences` | Replace preferences: `{ preferences: string[] }` |
| GET 🔒 | `/news` | News matching your preferences |
| GET 🔒 | `/news/search/:keyword` | Search news by keyword |
| POST 🔒 | `/news/:id/read` | Mark an article as read |
| POST 🔒 | `/news/:id/favorite` | Add an article to favorites |
| GET 🔒 | `/news/read` | List read articles |
| GET 🔒 | `/news/favorites` | List favorite articles |

## Validation & errors

Errors look like `{ "error": "...", "details": [...] }`.

- `400`: validation failed (missing or invalid email, password under 8 characters, preferences not an array of strings) or malformed JSON
- `401`: missing, invalid or expired token, or wrong login credentials
- `404`: unknown route or article
- `409`: email already registered
- `502` / `503`: the news provider failed or rate-limited the request

## Notes

- Passwords are hashed with bcrypt and must be 8 characters to 72 bytes long (bcrypt ignores anything past 72 bytes).
- JWTs expire after `JWT_EXPIRES_IN` (default `1h`). With `NODE_ENV=production`, the server refuses to start without `JWT_SECRET`.
- Preferences are trimmed, lowercased and de-duplicated.
- News responses are cached in memory per query for `NEWS_CACHE_TTL_SECONDS` (default 600), to save GNews's 100 requests/day quota.
