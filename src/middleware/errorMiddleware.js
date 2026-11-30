
// CENTRAL ERROR-HANDLING MIDDLEWARE
// Express recognises this as error middleware because it has four parameters.

const errorMiddleware = (err, req, res, next) => {
  // Log the error for debugging
  console.error(err);

  // Use the status code supplied by the error, or default to 500
  const statusCode = err.statusCode || err.status || 500;

  // Avoid exposing internal error details for unexpected server errors
  const message =
    statusCode >= 500 ? "Internal server error" : err.message;

  // If headers have already been sent, pass the error to Express
  if (res.headersSent) {
    return next(err);
  }

  // Send a consistent error response
  res.status(statusCode).json({
    success: false,
    message,
  });
};

// EXPORT THE MIDDLEWARE
module.exports = errorMiddleware;
