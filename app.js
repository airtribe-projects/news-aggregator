// Read environment variables from .env file
require('dotenv').config();

const express = require('express');
const app = express();
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const newsRoutes = require('./routes/newsRoutes');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication routes
app.use('/users', authRoutes);

// Users routes
app.use('/users', userRoutes);

// News routes
app.use('/news', newsRoutes);

module.exports = app;