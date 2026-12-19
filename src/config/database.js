const mongoose = require('mongoose');
const env = require('./env');
const connectDatabase = () => mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
});

module.exports = connectDatabase;
