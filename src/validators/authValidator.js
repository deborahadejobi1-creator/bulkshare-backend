
const validateRegistration = (req, res, next) => {
  const { name, email, password } = req.body;

  // Check that all registration fields are provided
  if (!name || !email || !password) {
    return res.status(400).json({
      message: "Name, email, and password are required",
    });
  }

  // Check that the name is not just whitespace
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      message: "Please provide a valid name",
    });
  }

  // Check email format
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      message: "Please provide a valid email address",
    });
  }

  // Check password length
  if (typeof password !== "string" || password.length < 8) {
    return res.status(400).json({
      message: "Password must contain at least 8 characters",
    });
  }

  next();
};

// VALIDATE LOGIN DATA
const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "Email and password are required",
    });
  }

  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({
      message: "Please provide a valid email address",
    });
  }

  if (typeof password !== "string") {
    return res.status(400).json({
      message: "Password must be a string",
    });
  }

  next();
};

// EXPORT VALIDATORS
module.exports = {
  validateRegistration,
  validateLogin,
};
