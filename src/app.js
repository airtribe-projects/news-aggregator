const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.routes');
const preferenceRoutes = require('./routes/preference.routes');
const newsRoutes = require('./routes/news.routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/users', authRoutes);
app.use('/users', preferenceRoutes);
app.use('/news', newsRoutes);

app.use(errorMiddleware);

module.exports = app;
