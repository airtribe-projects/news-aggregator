require("dotenv").config();
const express = require('express');
const authRoutes = require("./routes/auth");
const { notFound, errorHandler } = require("./middlewares/errorHandler");
const app = express();
const port = process.env.PORT || 3000;
const preferencesRoutes = require('./routes/preferences');
const newsRoutes = require('./routes/news');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/users', authRoutes);
app.use('/users/preferences', preferencesRoutes);
app.use('/news', newsRoutes);

app.use(notFound);
app.use(errorHandler);

if(require.main === module){
app.listen(port, (err) => {
    if (err) {
        return console.log('Something bad happened', err);
    }
    console.log(`Server is listening on ${port}`);
});
}

module.exports = app;