
const validateRequiredFields = (fields) => {
    for (const [fieldName, value] of Object.entries(fields)) {
        if (typeof value !== 'string' || !value.trim()) {
            return `${fieldName} is required`;
        }
    }

    return null;
};

module.exports = {
    validateRequiredFields
};
