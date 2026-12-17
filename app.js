const dotenv = require("dotenv");
dotenv.config();

const express = require("express");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const port = 3000;

const mongodb_uri = process.env.MONGODB_URL;
const mongoose = require("mongoose");

const userRoutes = require("./routes/usersRoutes");
const newsRoutes = require("./routes/newsRoutes");
const newsRefresher = require("./utils/newsRefresher");

app.use("/users", userRoutes);
app.use("/news", newsRoutes);

mongoose.connect(mongodb_uri).then(() => {
  app.listen(port, (err) => {
    if (err) {
      return console.log("Something bad happened", err);
    }
    console.log(`Server is listening on ${port}`);
    newsRefresher.start();
  });
}).catch((err) => {
  console.log("MongoDB connection error:", err);
});

module.exports = app;
