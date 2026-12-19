const users = [];
let nextId = 1;

function findByEmail(email) {
  return users.find((u) => u.email === email.toLowerCase());
}

function findById(id) {
  return users.find((u) => u.id === id);
}

function createUser({ name, email, password, preferences }) {
  const user = {
    id: nextId++,
    name,
    email: email.toLowerCase(),
    password,
    preferences,
    read: [],
    favorites: []
  };
  users.push(user);
  return user;
}

const updatePreferences = (id, preferences) => {
  const user = findById(id);
  user.preferences = preferences;
  return user;
};

module.exports = { findByEmail, findById, createUser, updatePreferences};