const User = require('../data/users');

const getPreferences = (req, res) => {
  res.json({ preferences: req.user.preferences });
};

const updatePreferences = (req, res, next) => {
  try {
    const { preferences } = req.body;

    if (!Array.isArray(preferences) || !preferences.every((p) => typeof p === 'string')) {
      return res.status(400).json({ error: 'preferences must be an array of strings' });
    }

    const updated = User.updatePreferences(req.user.id, preferences);
    res.json({ message: 'Preferences updated', preferences: updated.preferences });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPreferences, updatePreferences };