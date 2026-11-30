
const express = require("express");

// Import authentication controllers
const { register, login } = require("../controllers/authController");

// Import authentication validators
const {
  validateRegistration,
  validateLogin,
} = require("../validators/authValidator");

// Create a separate router for authentication routes
const router = express.Router();

// REGISTRATION ROUTE
router.post("/register", validateRegistration, register);

// LOGIN ROUTE
router.post("/login", validateLogin, login);

// Export the router
module.exports = router;
