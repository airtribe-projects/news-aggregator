
const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema({
    title: String,
    description: String,
    content: String,
    url: {
        type: String,
        required: true,
        unique: true
    },
    imageUrl: String,
    source: String,
    author: String,
    category: String,
    publishedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('News', newsSchema);
