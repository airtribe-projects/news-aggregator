const mongoose = require('mongoose');
const { allowedLanguages } = require('../config/news-preferences');

const userSchema = new mongoose.Schema({
    name: { type: String, trim: true },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
    },
    passwordHash: { type: String, required: true },
    preferences: { type: [String], default: [] },
    language: { type: String, enum: Array.from(allowedLanguages), default: null },
}, {
    timestamps: true,
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
