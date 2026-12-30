# News Aggregator API

A RESTful API for a personalized news aggregator built with Node.js, Express.js, bcrypt, and JWT. This API allows users to register, login, manage their news preferences, and fetch personalized news articles from external news APIs.

## Features

- **User Authentication**: Secure signup and login with JWT token-based authentication
- **Password Security**: Passwords are hashed using bcrypt before storage
- **User Preferences**: Users can set and update their news topic preferences
- **News Aggregation**: Fetch news articles based on user preferences from external APIs
- **Caching**: Built-in caching mechanism (5-minute TTL) to optimize API calls
- **Input Validation**: Comprehensive validation for all endpoints
- **Error Handling**: Robust error handling throughout the application

## Prerequisites

- Node.js >= 18.0.0
- npm (comes with Node.js)

## Installation

1. Clone the repository:
```bash
git clone <your-fork-url>
cd news-aggregator
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Configure environment variables:
Create a `.env` file in the root directory:
```env
JWT_SECRET=your-secret-key-change-in-production
NEWS_API_KEY=your-news-api-key
NEWS_API_URL=https://newsapi.org/v2/everything
PORT=3000
```

**Note**: The API works without an API key by providing mock data for testing purposes.

## Running the Application

Start the server:
```bash
node app.js
```

The server will start on `http://localhost:3000`

## Running Tests

Execute the test suite:
```bash
npm run test
```

All test cases should pass successfully.

## API Endpoints

### 1. User Signup

Register a new user account.

**Endpoint**: `POST /users/signup`

**Request Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "preferences": ["technology", "sports"]
}
```

**Response** (200 OK):
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "preferences": ["technology", "sports"]
  }
}
```

**Validation Rules**:
- `name`: Required, non-empty string
- `email`: Required, valid email format
- `password`: Required, minimum 6 characters
- `preferences`: Optional array of strings

### 2. User Login

Authenticate and receive a JWT token.

**Endpoint**: `POST /users/login`

**Request Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response** (200 OK):
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Error Response** (401 Unauthorized):
```json
{
  "error": "Invalid credentials"
}
```

### 3. Get User Preferences

Retrieve the logged-in user's news preferences.

**Endpoint**: `GET /users/preferences`

**Headers**:
```
Authorization: Bearer <your-jwt-token>
```

**Response** (200 OK):
```json
{
  "preferences": ["technology", "sports"]
}
```

### 4. Update User Preferences

Update the logged-in user's news preferences.

**Endpoint**: `PUT /users/preferences`

**Headers**:
```
Authorization: Bearer <your-jwt-token>
```

**Request Body**:
```json
{
  "preferences": ["technology", "sports", "science"]
}
```

**Response** (200 OK):
```json
{
  "message": "Preferences updated successfully",
  "preferences": ["technology", "sports", "science"]
}
```

### 5. Get News Articles

Fetch news articles based on user preferences.

**Endpoint**: `GET /news`

**Headers**:
```
Authorization: Bearer <your-jwt-token>
```

**Response** (200 OK):
```json
{
  "news": [
    {
      "title": "Breaking Tech News",
      "description": "Latest developments in technology...",
      "url": "https://example.com/article",
      "source": "Tech News Source",
      "publishedAt": "2024-01-15T10:30:00Z",
      "author": "Jane Smith",
      "urlToImage": "https://example.com/image.jpg"
    }
  ],
  "cached": false
}
```

**Note**: The `cached` field indicates whether the response is from cache or freshly fetched.

## External News APIs

The application supports multiple news API providers. Here are some free options:

1. **NewsAPI** - [https://newsapi.org](https://newsapi.org)
   - 100 requests/day on free tier
   - Set `NEWS_API_URL=https://newsapi.org/v2/everything`

2. **GNews API** - [https://gnews.io](https://gnews.io)
   - 100 requests/day on free tier
   - Set `NEWS_API_URL=https://gnews.io/api/v4/search`

3. **NewsCatcher** - [https://newscatcherapi.com](https://newscatcherapi.com)
   - Free tier available

4. **NewsAPI.ai** - [https://newsapi.ai](https://newsapi.ai)
   - 2000 requests/month on free tier

To use any of these APIs:
1. Sign up for an API key
2. Set the `NEWS_API_KEY` environment variable
3. Configure `NEWS_API_URL` for the specific provider

## Project Structure

```
news-aggregator/
├── controllers/
│   ├── authController.js       # Authentication logic
│   ├── newsController.js       # News fetching logic
│   └── preferencesController.js # User preferences logic
├── middleware/
│   └── auth.js                 # JWT authentication middleware
├── routes/
│   ├── auth.js                 # Authentication routes
│   ├── news.js                 # News routes
│   └── preferences.js          # Preferences routes
├── utils/
│   ├── dataStore.js            # In-memory data storage
│   └── validators.js           # Input validation functions
├── test/
│   └── server.test.js          # Test suite
├── app.js                      # Main application file
├── package.json
└── README.md
```

## Security Features

- **Password Hashing**: Uses bcrypt with 10 salt rounds
- **JWT Tokens**: Expire after 24 hours
- **Protected Routes**: Authentication required for sensitive endpoints
- **Input Validation**: All inputs are validated before processing
- **Error Handling**: Secure error messages without exposing sensitive data

## Caching Strategy

The application implements a simple in-memory cache for news articles:
- **TTL (Time To Live)**: 5 minutes
- **Purpose**: Reduces external API calls and improves response time
- **Invalidation**: Automatic after TTL expires

## Development Notes

- **Data Storage**: Currently uses in-memory storage (array). In production, integrate a database (MongoDB, PostgreSQL, etc.)
- **Environment Variables**: Use a `.env` file and `dotenv` package for production
- **Secret Keys**: Change the default JWT secret in production
- **API Rate Limits**: Be mindful of external API rate limits on free tiers

## Error Codes

- **200**: Success
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (missing or invalid token, invalid credentials)
- **403**: Forbidden (expired token)
- **404**: Not Found (resource doesn't exist)
- **500**: Internal Server Error

## Testing

The test suite includes:
- User signup with valid and invalid data
- User login with correct and incorrect credentials
- Retrieving user preferences with and without authentication
- Updating user preferences
- Fetching news articles with and without authentication

Run tests with:
```bash
npm run test
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests to ensure they pass
5. Submit a pull request

## License

ISC

## Author

Airtribe

## Support

For questions or issues, please open an issue in the GitHub repository.
