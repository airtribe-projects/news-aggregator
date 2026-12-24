# News Aggregator API

This is a REST API for personalized news. It uses Node.js, Express, bcrypt and JWT. A user signs up, logs in, saves news preferences, and gets articles that match them from the [GNews API](https://gnews.io). The API keeps users in memory, so they are removed when the server restarts.

## Requirements

- Node.js 18 to 22.
- npm.
- A free GNews API key (optional, see below).

**Note:** The tests do not work on Node.js 24 or higher. On these versions, `npm run test` stops with a timeout. This comes from the `tap` version in the starter, not from the API.

## Setup

1. Install the dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in the values:

   | Variable         | Use                                   | If not set                                    |
   | ---------------- | ------------------------------------- | --------------------------------------------- |
   | `PORT`           | Port for the server.                  | The server uses port 6969.                    |
   | `JWT_SECRET_KEY` | Secret used to sign login tokens.     | An insecure development secret, with a warning. With `NODE_ENV=production`, the server does not start. |
   | `NEWS_API_KEY`   | Your GNews API key.                   | `GET /news` gives an empty list, with a warning. |

3. Start the server:
   ```bash
   npm run dev
   ```

`app.js` builds the Express app and `server.js` starts it. The tests import `app.js`, so they do not open a port.

## Tests

```bash
npm run test
```

The tests pass with or without a `.env` file.

## Endpoints

| Method | Path                | Token | Result                                        | Status |
| ------ | ------------------- | ----- | --------------------------------------------- | ------ |
| POST   | `/users/signup`     | No    | Registers a user.                             | 200    |
| POST   | `/users/login`      | No    | Gives a JWT for the user.                     | 200    |
| GET    | `/users/preferences`| Yes   | Gives the user's preferences.                 | 200    |
| PUT    | `/users/preferences`| Yes   | Replaces the user's preferences.              | 200    |
| GET    | `/news`             | Yes   | Gives news articles for the user's preferences. | 200  |

For the endpoints that need a token, send the token from `/users/login` in this header:

```
Authorization: Bearer <token>
```

The header must be exactly `Bearer`, one space, and the token. The word `Bearer` is case-sensitive. The API rejects other schemes and extra text with status 401.

A token expires after 1 hour.

### Examples

```bash
curl -X POST http://localhost:6969/users/signup \
  -H "Content-Type: application/json" \
  -d '{"name": "Clark Kent", "email": "clark@superman.com", "password": "Krypt()n8", "preferences": ["movies", "comics"]}'

curl -X POST http://localhost:6969/users/login \
  -H "Content-Type: application/json" \
  -d '{"email": "clark@superman.com", "password": "Krypt()n8"}'

curl -X PUT http://localhost:6969/users/preferences \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"preferences": ["movies", "comics", "games"]}'

curl http://localhost:6969/news -H "Authorization: Bearer <token>"
```

`GET /news` gives this:

```json
{
  "news": [
    {
      "title": "...",
      "description": "...",
      "content": "...",
      "url": "https://...",
      "image": "https://...",
      "publishedAt": "2026-12-19T10:00:00Z",
      "source": { "name": "...", "url": "https://..." }
    }
  ]
}
```

## How `/news` works

- The API searches GNews for English articles that match any of the user's preferences, for example `movies OR comics`.
- If the user has no preferences, the API gives the top headlines.
- The articles are sent in the same format GNews gives them.

### Cache

The free GNews plan allows 100 requests a day, so the API keeps the articles in memory for 10 minutes.

- A repeat request in this time does not call GNews.
- Users with the same preferences share one result. The order and the case of the preferences do not matter.
- All users without preferences share the top headlines.
- Errors are not cached.
- The cache is empty after the server restarts.

## Validation

- Send the body as JSON.
- Signup needs `name`, `email` and `password`. `preferences` is optional.
- `name` must not be empty or contain only spaces.
- `email` must have a valid format, for example `clark@superman.com`. It must not contain spaces.
- `password` must be longer than 6 characters. Spaces at the start and end do not count.
- Login needs `email` and `password`, with the same rules as signup.
- Updating preferences needs `preferences`: a non-empty array. Each preference must be a string that is not empty or only spaces.

## Errors

All errors have this format:

```json
{ "type": "Unauthorized", "message": "Invalid Token: User is not logged in" }
```

| Status | Cause                                                       |
| ------ | ----------------------------------------------------------- |
| 400    | The body is not valid, or the email is already registered.  |
| 401    | The email or password is wrong, or the token is missing or not valid. Login gives the same message for a wrong email and a wrong password. |
| 404    | The user does not exist. The route is unknown.              |
| 500    | An unexpected error occurred on the server.                 |
| 502    | GNews could not be reached or returned an error, for example when the daily request limit is reached. |

For status 500 and higher, the `message` is always `Internal Server Error`. The API does not send internal details to the client. It writes the full error to the server log. Errors with status 400 to 499 are not logged.
