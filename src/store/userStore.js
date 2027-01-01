// In-memory user store. Swap for a database in production.
const crypto = require('crypto');

const users = new Map(); // id -> user
const emailIndex = new Map(); // lowercase email -> id

function create({ name, email, passwordHash, preferences }) {
    const user = {
        id: crypto.randomUUID(),
        name,
        email,
        passwordHash,
        preferences,
        readArticles: new Map(),
        favoriteArticles: new Map(),
        createdAt: new Date().toISOString(),
    };
    users.set(user.id, user);
    emailIndex.set(email.toLowerCase(), user.id);
    return user;
}

function findByEmail(email) {
    const id = emailIndex.get(email.toLowerCase());
    return id ? users.get(id) : undefined;
}

function findById(id) {
    return users.get(id);
}

module.exports = { create, findByEmail, findById };
