const express = require('express');
const router = express.Router();
const { signup, login } = require('../controllers/authController');

// POST /users/signup - Register a new user
router.post('/signup', signup);

// POST /users/login - Login and get JWT token
router.post('/login', login);

module.exports = router;
