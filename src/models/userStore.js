// In-memory user store. Data is lost when the server restarts.
const users = new Map(); // key: lowercase email

function findByEmail(email) {
    return users.get(email.toLowerCase());
}

function findById(id) {
    for (const user of users.values()) {
        if (user.id === id) return user;
    }
    return undefined;
}

function updatePreferences(id, preferences) {
    const user = findById(id);
    if (!user) return undefined;
    user.preferences = preferences;
    return user;
}

function create({ name, email, passwordHash, preferences = [] }) {
    const user = {
        id: users.size + 1,
        name,
        email: email.toLowerCase(),
        passwordHash,
        preferences,
        // article id -> { article, at }. The article is copied in, so the list
        // survives the article dropping out of the cache.
        readArticles: new Map(),
        favoriteArticles: new Map(),
    };
    users.set(user.email, user);
    return user;
}

const LISTS = { read: 'readArticles', favorite: 'favoriteArticles' };

// Adds an article to the user's 'read' or 'favorite' list. Returns false if it was already there.
function addToList(user, list, article) {
    const map = user[LISTS[list]];
    if (map.has(article.id)) return false;
    map.set(article.id, { article, at: new Date().toISOString() });
    return true;
}

// Returns false if the article wasn't in the list.
function removeFromList(user, list, articleId) {
    return user[LISTS[list]].delete(articleId);
}

// Most recently added first.
function getList(user, list) {
    return [...user[LISTS[list]].values()].reverse();
}

module.exports = {
    findByEmail, findById, create, updatePreferences, addToList, removeFromList, getList,
};
