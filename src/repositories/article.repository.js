const isTest = process.env.NODE_ENV === 'test';
const testArticles = new Map();
const Article = isTest ? null : require('../models/article.model');
const collectionFields = {
    read: 'readAt',
    favourites: 'favouriteAt',
};

const getTestCollection = (userId, collectionName, create = false) => {
    let userCollections = testArticles.get(userId);
    if (!userCollections && create) {
        userCollections = {
            read: new Map(),
            favourites: new Map(),
        };
        testArticles.set(userId, userCollections);
    }
    return userCollections ? userCollections[collectionName] : null;
};

module.exports = {
    async mark(userId, collectionName, article) {
        if (isTest) {
            const collection = getTestCollection(userId, collectionName, true);
            collection.set(article.url, article);
            return article;
        }

        const field = collectionFields[collectionName];
        const result = await Article.findOneAndUpdate(
            { userId, url: article.url },
            { $set: { article, [field]: new Date() } },
            { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
        ).exec();
        return result.article;
    },

    async list(userId, collectionName) {
        if (isTest) {
            const collection = getTestCollection(userId, collectionName);
            return collection ? Array.from(collection.values()) : [];
        }

        const field = collectionFields[collectionName];
        const records = await Article.find({
            userId,
            [field]: { $ne: null },
        }).sort({ [field]: -1 }).select({ article: 1, _id: 0 }).lean().exec();
        return records.map((record) => record.article);
    },

    async remove(userId, collectionName, articleUrl) {
        if (isTest) {
            const collection = getTestCollection(userId, collectionName);
            return collection ? collection.delete(articleUrl) : false;
        }

        const field = collectionFields[collectionName];
        const result = await Article.updateOne(
            { userId, url: articleUrl, [field]: { $ne: null } },
            { $set: { [field]: null } }
        ).exec();
        if (result.modifiedCount === 0) return false;

        await Article.deleteOne({
            userId,
            url: articleUrl,
            readAt: null,
            favouriteAt: null,
        }).exec();
        return true;
    },
};
