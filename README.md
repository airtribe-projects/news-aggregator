# Personalized News Aggregator API

A RESTful API built with **Node.js**, **Express.js**, and **MongoDB**
that provides personalized news based on each user's selected
preferences. Users can create an account, log in, manage their
preferences, and retrieve news articles matched to those preferences.

## Features

-   User registration and login
-   Password hashing with `bcrypt`
-   JWT-based authentication
-   Protected user preference endpoints
-   Create and update news preferences
-   Fetch personalized news from the NewsAPI service
-   In-memory caching to reduce repeated external API requests
-   Request validation with `express-validator`
-   Centralized error handling
-   MongoDB data persistence with Mongoose

## Tech Stack

-   **Runtime:** Node.js
-   **Framework:** Express.js
-   **Database:** MongoDB
-   **ODM:** Mongoose
-   **Authentication:** JSON Web Token (JWT)
-   **Password security:** bcrypt
-   **Validation:** express-validator
-   **External news provider:** NewsAPI

## Project Structure

``` text
news-aggregator/
├── config/
│   ├── db.js
│   └── testDb.js
├── controllers/
│   ├── authController.js
│   ├── newsController.js
│   └── userController.js
├── middleware/
│   ├── authMiddleware.js
│   ├── authValidators.js
│   ├── errorMiddleware.js
│   ├── preferenceValidators.js
│   └── validationMiddleware.js
├── models/
│   ├── newsModel.js
│   └── userModel.js
├── routes/
│   ├── authRoutes.js
│   ├── newsRoutes.js
│   └── userRoutes.js
├── services/
│   └── newsService.js
├── test/
│   ├── mocks/
│   │   └── newsMock.js
│   └── server.test.js
├── utils/
│   └── cache.js
├── .env.example
├── .gitignore
├── app.js
├── server.js
└── package.json
```

> The tree describes the intended project layout. If your repository
> uses different filenames, update this section to match the files
> actually committed.

## Prerequisites

Make sure you have the following installed:

-   Node.js (LTS version recommended)
-   npm
-   MongoDB running locally, or access to a MongoDB connection string
-   A NewsAPI API key

## Installation

1.  Clone your repository:

    ``` bash
    git clone https://github.com/YOUR_GITHUB_USERNAME/news-aggregator.git
    ```

2.  Move into the project directory:

    ``` bash
    cd news-aggregator
    ```

3.  Install dependencies:

    ``` bash
    npm install
    ```

4.  Create your local environment file:

    ``` bash
    cp .env.example .env
    ```

    On Windows PowerShell, use:

    ``` powershell
    Copy-Item .env.example .env
    ```

5.  Update `.env` with your own local configuration and API key.

## Environment Variables

Create a `.env` file in the project root. Use the following variables:

``` env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/news_aggregator
MONGO_TEST_URI=mongodb://127.0.0.1:27017/news_aggregator_test
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
NEWS_API_KEY=your_newsapi_key
NEWS_API_URL=https://newsapi.org/v2/everything
CACHE_TTL=300
```

  Variable           Description
  ------------------ -------------------------------------------------
  `PORT`             Port on which the API server runs
  `MONGO_URI`        MongoDB connection string for the application
  `MONGO_TEST_URI`   MongoDB connection string for the test database
  `JWT_SECRET`       Secret used to sign and verify JWTs
  `JWT_EXPIRES_IN`   JWT expiration duration, for example `1d`
  `NEWS_API_KEY`     API key issued by NewsAPI
  `NEWS_API_URL`     NewsAPI endpoint used by the news service
  `CACHE_TTL`        Cache lifetime in seconds

**Security:** Never commit your real `.env` file, API keys, database
credentials, or JWT secret. Keep `.env` in `.gitignore`. Commit
`.env.example` with placeholder values only. Use a newly generated,
strong JWT secret for any deployed environment.

## Running the Application

Start the server using the script configured in `package.json`. For
example:

``` bash
npm start
```

If your project defines a development script, you can use:

``` bash
npm run dev
```

The API will be available at:

``` text
http://localhost:3000
```

The actual port is determined by the `PORT` environment variable.

## API Endpoints

All request and response examples below are illustrative. The exact
accepted preference values and response fields depend on the
implementation.

### Authentication

  Method   Endpoint          Description                Authentication
  -------- ----------------- -------------------------- ----------------
  `POST`   `/users/signup`   Register a new user        No
  `POST`   `/users/login`    Log in and receive a JWT   No

Example signup request:

``` json
{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "StrongPassword123",
  "preferences": ["technology", "business"]
}
```

Example login request:

``` json
{
  "email": "alex@example.com",
  "password": "StrongPassword123"
}
```

### User Preferences

  ----------------------------------------------------------------------------
  Method            Endpoint               Description       Authentication
  ----------------- ---------------------- ----------------- -----------------
  `GET`             `/users/preferences`   Retrieve the      Bearer token
                                           logged-in user's  
                                           preferences       

  `PUT`             `/users/preferences`   Update the        Bearer token
                                           logged-in user's  
                                           preferences       
  ----------------------------------------------------------------------------

Example update request:

``` json
{
  "preferences": ["technology", "sports"]
}
```

### Personalized News

  -----------------------------------------------------------------------
  Method            Endpoint          Description       Authentication
  ----------------- ----------------- ----------------- -----------------
  `GET`             `/news`           Retrieve news     Bearer token
                                      based on the      
                                      logged-in user's  
                                      preferences       

  -----------------------------------------------------------------------

## Authentication

For protected endpoints, include the JWT returned by the login endpoint
in the request header:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

Requests without a valid token should receive an unauthorized response.

## Error Handling

The API uses centralized error handling for request and application
errors. Responses may include appropriate HTTP status codes for
validation failures, authentication errors, missing routes, duplicate
user accounts, database errors, and external news-provider failures.

## Caching

News responses are cached in memory for the duration configured by
`CACHE_TTL` (in seconds). This can reduce repeated calls to the external
news provider for the same cache key. Because the cache is in memory,
cached data is cleared when the server process restarts and is not
shared between multiple server instances.

## Testing

Run the test suite with:

``` bash
npm test
```

If your project uses a separate test script, follow the script defined
in `package.json`.

> Run the tests before submitting the project and confirm that they pass
> in your environment. Do not describe the test suite as passing until
> you have run it successfully.

## Git Submission

Before pushing your project, check that secrets are not staged:

``` bash
git status
```

If `.env` was previously tracked, remove it from Git tracking (this
keeps the local file on your machine):

``` bash
git rm --cached .env
```

Then commit and push your changes:

``` bash
git add .
git commit -m "Complete personalized news aggregator API"
git push origin master
```

## Author

**Sanjit Kissan**

------------------------------------------------------------------------

Built as a backend REST API project using Node.js, Express.js, and
MongoDB.
