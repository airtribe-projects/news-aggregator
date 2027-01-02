const express = require('express');
const config = require('./src/config');
const userRoutes = require('./src/routes/users');
const newsRoutes = require('./src/routes/news');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use('/users', userRoutes);
// Also at the root, so /register, /login and /preferences work as the spec lists them.
app.use('/', userRoutes);
app.use('/news', newsRoutes);

app.use(notFound);
app.use(errorHandler);

// Only bind a port when run directly (`node app.js`), not when imported by tests.
if (require.main === module) {
    app.listen(config.port, () => {
        console.log(`Server is listening on ${config.port}`);
    });
}

module.exports = app;
