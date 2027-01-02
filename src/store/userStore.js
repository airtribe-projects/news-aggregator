// In-memory user store. Swap for a database in production.
const crypto = require('crypto');
const HttpError = require('../utils/HttpError');

const users = new Map(); // id -> user
const emailIndex = new Map(); // lowercase email -> id

function create({ name, email, passwordHash, preferences }) {
    // Enforced here too: two concurrent signups can both pass the caller's
    // check while bcrypt is hashing.
    if (emailIndex.has(email.toLowerCase())) {
        throw new HttpError(409, 'A user with this email already exists');
    }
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

// The fields that are safe to send to clients (never the password hash).
function toPublic(user) {
    return { id: user.id, name: user.name, email: user.email, preferences: user.preferences };
}

module.exports = { create, findByEmail, findById, toPublic };
