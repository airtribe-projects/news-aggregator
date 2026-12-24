const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.routes');
const preferenceRoutes = require('./routes/preference.routes');
const newsRoutes = require('./routes/news.routes');
const errorMiddleware = require('./middlewares/error.middleware');
const AppError = require('./utils/AppError');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(authRoutes);
app.use(preferenceRoutes);
app.use('/users', authRoutes);
app.use('/users', preferenceRoutes);
app.use('/news', newsRoutes);

app.use((req, res, next) => {
    next(new AppError('Endpoint not found', 404));
});

app.use(errorMiddleware);

module.exports = app;
