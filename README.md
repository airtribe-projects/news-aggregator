# News Aggregator API

A RESTful API for a personalized news aggregator built with Node.js, Express, MongoDB (Mongoose), `bcryptjs`, JWT, `axios`, and `node-cache`.

## Features

- User registration and login with password hashing (`bcryptjs`) and JWT authentication (`1d` expiry)
- Protected user news preferences management (`GET` / `PUT`)
- Personalized news fetching from [NewsAPI](https://newsapi.org/docs) based on user preferences
- In-memory response caching (`node-cache`, 5-minute TTL) to reduce external API calls
- Input validation and centralized error handling (malformed JSON, unknown routes, duplicate emails, invalid/expired tokens)

## Tech Stack

- **Runtime:** Node.js (`>= 18.0.0`)
- **Framework:** Express
- **Database:** MongoDB with Mongoose
- **Authentication:** `jsonwebtoken`, `bcryptjs`
- **HTTP Client & Caching:** `axios`, `node-cache`
- **Testing:** `tap`, `supertest`

## Project Structure

```text
news-aggregator/
├── Config/
│   └── db.js                 # MongoDB connection setup
├── Controllers/
│   ├── newsController.js     # Personalized news fetching & caching
│   └── userController.js     # Signup, login, and preferences handlers
├── Middleware/
│   └── authMiddleware.js     # Bearer JWT verification
├── Models/
│   └── UserModel.js          # Mongoose user schema & password hashing hook
├── routes/
│   ├── newsRoute.js          # /news route
│   └── userRoutes.js         # /users routes
├── test/
│   └── server.test.js        # Integration tests using tap + supertest
├── utils/
│   └── newsCache.js          # NodeCache instance (stdTTL: 300s)
├── app.js                    # Express app & middleware configuration
├── Server.js                 # Server entry point
└── package.json
```

## Setup & Installation

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/mrritikjain/news-aggregator.git
   cd news-aggregator
   npm install
   ```

2. **Create a `.env` file in the root directory:**
   ```env
   PORT=3000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   NEWS_API_KEY=your_newsapi_key
   ```

3. **Run the server:**
   ```bash
   npm start
   ```

4. **Run tests:**
   ```bash
   npm run test
   ```
   > **Note:** Ensure your MongoDB database does not already contain `clark@superman.com` before re-running the test suite, as `POST /users/signup` expects a fresh user.

## API Endpoints

### Health Check
- `GET /` — Returns `{ "success": true, "message": "News Aggregator API is running." }`

### Users (`/users`)
- `POST /users/signup` — Register a new user
  - Body: `{ "name": "Clark Kent", "email": "clark@superman.com", "password": "...", "preferences": ["movies", "comics"] }`
  - Responses: `200` (created), `400` (missing/invalid fields), `409` (email already exists)
- `POST /users/login` — Log in and receive a JWT
  - Body: `{ "email": "clark@superman.com", "password": "..." }`
  - Responses: `200` (`{ message, token, user }`), `400` (missing fields), `401` (invalid credentials)
- `GET /users/preferences` *(Protected — `Authorization: Bearer <token>`)* — Fetch the user's preferences
  - Responses: `200` (`{ message, preferences }`), `401` (missing/invalid token)
- `PUT /users/preferences` *(Protected — `Authorization: Bearer <token>`)* — Replace the user's preferences (array of strings)
  - Body: `{ "preferences": ["movies", "comics", "games"] }`
  - Responses: `200` (`{ message, preferences }`), `400` (invalid format), `401` (missing/invalid token)

### News (`/news`)
- `GET /news` *(Protected — `Authorization: Bearer <token>`)* — Fetch personalized English articles matching the user's saved preferences
  - Responses: `200` (`{ message, cached, news }`), `400` (no preferences set), `401` (missing/invalid token), `502`/`504` (NewsAPI error/timeout)
