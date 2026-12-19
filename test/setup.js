
require('dotenv').config();

const {
    connectTestDB,
    disconnectTestDB
} = require('../config/testDb');

const setupDatabase = async () => {
    await connectTestDB();
};

const cleanupDatabase = async () => {
    await disconnectTestDB();
};

module.exports = {
    setupDatabase,
    cleanupDatabase
};
