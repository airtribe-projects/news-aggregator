// Input validation utilities

const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

const validatePassword = (password) => {
    // At least 6 characters
    return password && password.length >= 6;
};

const validateSignup = (data) => {
    const errors = [];

    if (!data.name || data.name.trim().length === 0) {
        errors.push('Name is required');
    }

    if (!data.email) {
        errors.push('Email is required');
    } else if (!validateEmail(data.email)) {
        errors.push('Invalid email format');
    }

    if (!data.password) {
        errors.push('Password is required');
    } else if (!validatePassword(data.password)) {
        errors.push('Password must be at least 6 characters long');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

const validateLogin = (data) => {
    const errors = [];

    if (!data.email) {
        errors.push('Email is required');
    }

    if (!data.password) {
        errors.push('Password is required');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

const validatePreferences = (data) => {
    const errors = [];

    if (!data.preferences) {
        errors.push('Preferences are required');
    } else if (!Array.isArray(data.preferences)) {
        errors.push('Preferences must be an array');
    }

    return {
        isValid: errors.length === 0,
        errors
    };
};

module.exports = {
    validateSignup,
    validateLogin,
    validatePreferences
};
