
const users = require('../config/users');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validateRequiredFields } = require('../utils/validationUtils');

// Login user
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Common response for invalid credentials
        const sendInvalidCredentials = () => {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        };

        // Validate required fields
        const validationError = validateRequiredFields({
            Email: email,
            Password: password
        });

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Find user by email
        const user = users.find(
            user => user.email === normalizedEmail
        );

        if (!user) {
            return sendInvalidCredentials();
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return sendInvalidCredentials();
        }

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is not configured');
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
        console.error('Login error:', error);

        return res.status(500).json({
            message: 'Error logging in user'
        });
    }
};

// Signup user
const signup = async (req, res) => {
    try {
        const { name, email, password, preferences } = req.body;

        // Validate required fields
        const validationError = validateRequiredFields({
            Username: name,
            Email: email,
            Password: password
        });

        if (validationError) {
            return res.status(400).json({
                message: validationError
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                message: 'Please enter a valid email address'
            });
        }

        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters long'
            });
        }

        // Validate preferences
        if (preferences !== undefined && !Array.isArray(preferences)) {
            return res.status(400).json({
                message: 'Preferences must be an array'
            });
        }

        if (preferences && !preferences.every(
            item => typeof item === 'string' && item.trim() !== ''
        )) {
            return res.status(400).json({
                message: 'All preferences must be a non-empty string'
            });
        }

        // Check existing user
        const existingUser = users.find(
            user => user.email === normalizedEmail
        );

        if (existingUser) {
            return res.status(409).json({
                message: 'User already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = {
            id: Date.now().toString(),
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            preferences: (preferences || []).map(item => item.trim())
        };

        users.push(newUser);

        return res.status(200).json({
            message: 'User created successfully'
        });

    } catch (error) {
        console.error('Signup error:', error);

        return res.status(500).json({
            message: 'Error signing up user'
        });
    }
};

module.exports = {
    login,
    signup
};
