const User = require("../Models/UserModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// REGISTER USER
const registerUser = async (req, res) => {
  try {
    const { name, email, password, preferences } = req.body;

    // Validate required fields
    if (
      !name?.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Please provide all required fields.",
      });
    }
// Validate preferences
if (
  preferences !== undefined &&
  (
    !Array.isArray(preferences) ||
    !preferences.every((item) => typeof item === "string")
  )
) {
  return res.status(400).json({
    message: "Preferences must be an array of strings.",
  });
}

// Trim individual preferences
const normalizedPreferences = (preferences || [])
  .map((item) => item.trim())
  .filter(Boolean);
    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "User with this email already exists.",
      });
    }

    // Create new user
    const newUser = await User.create({
  name: name.trim(),
  email: normalizedEmail,
  password,
  preferences: normalizedPreferences,
});
    return res.status(200).json({
      message: "User registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        preferences: newUser.preferences,
      },
    });
  } catch (error) {
    console.error("Registration Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "User with this email already exists.",
      });
    }

    return res.status(500).json({
      message: "Server error during registration.",
    });
  }
};

// LOGIN USER
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Please provide all required fields.",
      });
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Find user and include password
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials.",
      });
    }

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials.",
      });
    }

    // Generate JWT token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Send response
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);

    return res.status(500).json({
      message: "Server error during login.",
    });
  }
};

// GET USER PREFERENCES

const getUserPreferences = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId).select("preferences");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      message: "Preferences fetched successfully.",
      preferences: user.preferences,
    });
  } catch (error) {
    console.error("Get Preferences Error:", error);

    return res.status(500).json({
      message: "Server error while fetching preferences.",
    });
  }
};

const updateUserPreferences = async (req, res) => {
  try {
    const userId = req.userId;
    const { preferences } = req.body;

    if (
      !Array.isArray(preferences) ||
      !preferences.every((item) => typeof item === "string")
    ) {
      return res.status(400).json({
        message: "Preferences must be an array of strings.",
      });
    }

    const normalizedPreferences = [
      ...new Set(preferences.map((item) => item.trim()).filter(Boolean)),
    ];

    const user = await User.findByIdAndUpdate(
      userId,
      { preferences: normalizedPreferences },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("preferences");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      message: "Preferences updated successfully.",
      preferences: user.preferences,
    });
  } catch (error) {
    console.error("Update Preferences Error:", error);

    return res.status(500).json({
      message: "Server error while updating preferences.",
    });
  }
};


module.exports = {
  registerUser,
  loginUser,
  getUserPreferences,
  updateUserPreferences,
};

