const mongoose = require('mongoose');
const env = require('./env');
console.log(env.mongoUri)
const connectDatabase = () => mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
});

module.exports = connectDatabase;
