
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const users = require('../data/users');

// 1. Signup
const signup = async (req, res) => {
    try {
        const { name, email, password, preferences } = req.body;

        // Validate input
        if (
            !name ||
            !email ||
            !password ||
            !Array.isArray(preferences)
        ) {
            return res.status(400).json({
                message: 'Please provide all required fields'
            });
        }

        // Check if user already exists
        const existingUser = users.find(
            user => user.email === email
        );

        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password: hashedPassword,
            preferences
        };

        users.push(newUser);

        return res.status(200).json({
            message: 'User registered successfully'
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Signup failed'
        });
    }
};


// 2. Login
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        // Find user
        const user = users.find(
            user => user.email === email
        );

        if (!user) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        return res.status(200).json({
            message: 'Login successful',
            token
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Login failed'
        });
    }
};


// 3. Get user preferences
const getPreferences = (req, res) => {
    const user = users.find(
        user => user.id === req.user.id
    );

    if (!user) {
        return res.status(404).json({
            message: 'User not found'
        });
    }

    return res.status(200).json({
        preferences: user.preferences
    });
};


// 4. Update user preferences
const updatePreferences = (req, res) => {
    const { preferences } = req.body;

    if (!Array.isArray(preferences)) {
        return res.status(400).json({
            message: 'Preferences must be an array'
        });
    }

    const user = users.find(
        user => user.id === req.user.id
    );

    if (!user) {
        return res.status(404).json({
            message: 'User not found'
        });
    }

    user.preferences = preferences;

    return res.status(200).json({
        message: 'Preferences updated successfully',
        preferences: user.preferences
    });
};


module.exports = {
    signup,
    login,
    getPreferences,
    updatePreferences
};
