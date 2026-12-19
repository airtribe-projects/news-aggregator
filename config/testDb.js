
const mongoose = require('mongoose');

const connectTestDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_TEST_URI);

        console.log('Test MongoDB connected');
    } catch (error) {
        console.error('Test DB connection failed:', error.message);
        throw error;
    }
};

const disconnectTestDB = async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
};

module.exports = {
    connectTestDB,
    disconnectTestDB
};
