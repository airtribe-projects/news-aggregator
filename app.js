
require('dotenv').config();

const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const userRoutes = require('./routes/userRoutes');
const newsRoutes = require('./routes/newsRoutes');

// Connect routes
app.use('/users', userRoutes);
app.use('/news', newsRoutes);

module.exports = app;

// Start server
if (require.main === module) {
    app.listen(process.env.PORT || 3000, () => {
        console.log('Server is running');
    });
}
