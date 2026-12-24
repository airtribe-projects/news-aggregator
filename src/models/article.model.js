const mongoose = require('mongoose');

const articleSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    url: { type: String, required: true },
    article: { type: mongoose.Schema.Types.Mixed, required: true },
    readAt: { type: Date, default: null },
    favouriteAt: { type: Date, default: null },
}, {
    timestamps: true,
});

articleSchema.index({ userId: 1, url: 1 }, { unique: true });

module.exports = mongoose.models.Article || mongoose.model('Article', articleSchema);
