const { users } = require('../utils/dataStore');
const { validatePreferences } = require('../utils/validators');

const getPreferences = (req, res) => {
    try {
        const userId = req.user.id;
        
        // Find user
        const user = users.find(u => u.id === userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({ 
            preferences: user.preferences || []
        });

    } catch (error) {
        console.error('Get preferences error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const updatePreferences = (req, res) => {
    try {
        const userId = req.user.id;
        const { preferences } = req.body;

        // Validate input
        const validation = validatePreferences(req.body);
        if (!validation.isValid) {
            return res.status(400).json({ 
                error: 'Validation failed', 
                details: validation.errors 
            });
        }

        // Find user
        const user = users.find(u => u.id === userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // Update preferences
        user.preferences = preferences;

        res.status(200).json({ 
            message: 'Preferences updated successfully',
            preferences: user.preferences
        });

    } catch (error) {
        console.error('Update preferences error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

module.exports = {
    getPreferences,
    updatePreferences
};
