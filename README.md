# Personalized News Aggregator API

A RESTful API built with **Node.js** and **Express.js** that lets users sign up, manage news preferences, and fetch personalized articles from [GNews](https://gnews.io/).

## Features

- User signup and login with password hashing using `bcrypt`.
- JWT-based authentication for protected routes.
- Create, view, and update news preferences.
- Fetch personalized news using the GNews API and Axios.
- Cache news responses in memory for five minutes.
- API tests using Tap and Supertest.

## Tech stack

Node.js · Express.js · Axios · bcrypt · jsonwebtoken · dotenv · Tap · Supertest

## Project structure

```text
news-aggregator/
├── config/          # In-memory user data
├── controllers/     # Authentication, user and news logic
├── middleware/      # JWT authentication
├── routes/          # API routes
├── services/        # GNews integration and caching
├── test/            # API tests
├── utils/           # Shared validation and user helpers
├── app.js           # Express app configuration
├── server.js        # Starts the server
└── package.json
```

## Requirements

- Node.js 18+
- npm
- A [GNews API key](https://gnews.io/)

## Setup

```bash
git clone <repository-url>
cd news-aggregator
npm install
```

Create a `.env` file in the project root:

```env
PORT=3000
JWT_SECRET=replace_with_a_long_random_secret
GNEWS_API_KEY=your_gnews_api_key
```

Start the API:

```bash
npm run dev
```

The server runs at `http://localhost:3000` by default.

## API

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/users/signup` | Register a user | No |
| `POST` | `/users/login` | Log in and receive a JWT | No |
| `GET` | `/users/protected` | Verify authentication | Yes |
| `GET` | `/users/preferences` | Get saved preferences | Yes |
| `PUT` | `/users/preferences` | Update preferences | Yes |
| `GET` | `/news` | Get personalized news | Yes |

Send the JWT with protected requests:

```http
Authorization: Bearer <token>
```

### Example payloads

**Signup — `POST /users/signup`**

```json
{
  "name": "Clark Kent",
  "email": "clark@superman.com",
  "password": "Krypt()n8",
  "preferences": ["technology", "science"]
}
```

**Login — `POST /users/login`**

```json
{
  "email": "clark@superman.com",
  "password": "Krypt()n8"
}
```

**Update preferences — `PUT /users/preferences`**

```json
{
  "preferences": ["technology", "sports"]
}
```

**Get personalized news — `GET /news`**

Send a GET request with the Bearer token. The API uses the logged-in user's saved preferences to search GNews and returns the matching articles.

## News caching

News results are cached in memory for **five minutes**. Repeated requests with the same preferences can use the cached response instead of making another Axios request to GNews.

The cache is cleared when the server restarts.

## Tests

```bash
npm test
```

The news endpoint test calls GNews and therefore needs a valid API key and internet access.

## Notes

- User data is currently stored in memory and is lost when the server restarts.
- JWTs expire after one hour; log in again to get a new token.
- The in-memory cache is intended for this learning project, not multi-instance production use.
