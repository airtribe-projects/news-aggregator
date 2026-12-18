const mongoose = require('mongoose');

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
}, {
    timestamps: true,
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
