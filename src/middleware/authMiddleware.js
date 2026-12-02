
const jwt = require("jsonwebtoken");

// VERIFY USER AUTHENTICATION
const protect = (req, res, next) => {
  try {
    // Make sure the JWT secret is configured
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Server authentication configuration error.",
      });
    }

    // Get the authorization header
    const authHeader = req.headers.authorization;

    // Check if the token exists and uses Bearer format
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Access denied. No token provided.",
      });
    }

    // Extract the token
    const token = authHeader.split(" ")[1];

    // Verify the token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the user's information to the request
    req.user = decoded;

    // Allow the request to continue
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// EXPORT THE MIDDLEWARE
module.exports = protect;
