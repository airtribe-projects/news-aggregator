if (require.main === module) {
    const port = process.env.PORT || 3000;
    require('./src/app').listen(port, () => {
        console.log(`Server is listening on ${port}`);
    });
}

module.exports = require('./src/app');