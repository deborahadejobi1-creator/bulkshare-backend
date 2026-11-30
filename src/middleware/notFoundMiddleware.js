
// HANDLE REQUESTS TO ROUTES THAT DO NOT EXIST

const notFoundMiddleware = (req, res, next) => {
  // Create an error describing the missing route
  const error = new Error(`Route not found: ${req.originalUrl}`);

  // Assign the HTTP 404 status code
  error.statusCode = 404;

  // Pass the error to the central error handler
  next(error);
};

// EXPORT THE MIDDLEWARE
module.exports = notFoundMiddleware;
