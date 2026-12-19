
const express = require('express');

const app = express();

// Import routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const newsRoutes = require('./routes/newsRoutes');

// Import error middleware
const errorMiddleware = require('./middleware/errorMiddleware');

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/users', authRoutes);
app.use('/users', userRoutes);
app.use('/news', newsRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Global error handler
app.use(errorMiddleware);

module.exports = app;
