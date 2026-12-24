const app = require('./src/app');

if (require.main === module) {
    const port = process.env.PORT || 3000;
    const connectDatabase = require('./src/config/database');

    connectDatabase()
        .then(() => {
            app.listen(port, () => {
                require('./src/services/news.service').startPeriodicCacheRefresh();
                console.log(`Server is listening on ${port}`);
            });
        })
        .catch((error) => {
            console.error('Failed to connect to MongoDB:', error.message);
            process.exitCode = 1;
        });
}

module.exports = app;


