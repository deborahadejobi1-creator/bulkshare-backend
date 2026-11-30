
const express = require("express");

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import user controller
const { getUserProfile } = require("../controllers/userController");

// Create a router
const router = express.Router();

// PROTECTED USER PROFILE ROUTE
// Only logged-in users can access this route
router.get("/profile", protect, getUserProfile);

// Export the router
module.exports = router;
