
const User = require("../models/User");

// GET THE PROFILE OF THE LOGGED-IN USER
const getUserProfile = async (req, res) => {
  try {
    // Find the user using the ID stored in the verified token
    // Exclude the password so it is never sent in the response
    const user = await User.findById(req.user.id).select("-password");

    // Check whether the user still exists
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Return the user's profile
    res.status(200).json({
      message: "User profile retrieved successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to retrieve user profile",
      error: error.message,
    });
  }
};

// EXPORT THE CONTROLLER
module.exports = {
  getUserProfile,
};
