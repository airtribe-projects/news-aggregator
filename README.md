# News Aggregator API

## Project Description

The News Aggregator API is a backend application built using Node.js and Express.js. It allows users to register, log in, manage their news preferences, and access news based on their selected interests.

The application provides user authentication and news-related API endpoints. It uses in-memory storage to manage user information and news data.

## Technologies Used

- Node.js
- Express.js
- JavaScript
- REST API
- JSON Web Token (JWT)
- bcrypt
- dotenv
- TAP (Testing Framework)
- Postman (API Testing)

## Project Structure

```text
news-aggregator/
│
├── controllers/
│   ├── userController.js
│   └── newsController.js
│
├── data/
│   ├── users.js
│   └── news.js
│
├── middleware/
│   └── authMiddleware.js
│
├── routes/
│   ├── userRoutes.js
│   └── newsRoutes.js
│
├── test/
│   └── server.test.js
│
├── .env
├── .gitignore
├── app.js
├── package.json
├── package-lock.json
└── README.md
```

## Installation

1. Clone the repository:

```bash
git clone <your-repository-url>
```

2. Navigate to the project folder:

```bash
cd news-aggregator
```

3. Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory and configure the required environment variables.

Example:

```env
PORT=3000
JWT_SECRET=your_jwt_secret
NEWS_API_KEY=your_news_api_key
```

Replace the example values with your actual configuration.

**Important:** Never upload your `.env` file or API keys to GitHub.

## Running the Application

Start the application using:

```bash
npm start
```

The server will run on:

```text
http://localhost:3000
```

## API Endpoints

### User APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /users/signup | Register a new user |
| POST | /users/login | Log in an existing user |
| GET | /users/preferences | Get user preferences |
| PUT | /users/preferences | Update user preferences |

### News APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /news | Get news articles |
 
**Note:** Protected endpoints require a valid JWT Bearer Token in the Authorization header.

## Testing

Run the test cases using:

```bash
npm test
```

The tests verify the API functionality, authentication, request validation, and expected responses.

API endpoints can also be tested using Postman.

## Data Storage

The application currently uses in-memory arrays to store user information and news data.

Data is stored temporarily and resets when the server restarts.

