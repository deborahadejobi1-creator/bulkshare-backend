
// SEND A SUCCESS RESPONSE
const sendSuccess = (res, statusCode, message, data = null) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

// SEND AN ERROR RESPONSE
const sendError = (res, statusCode, message, error = null) => {
  return res.status(statusCode).json({
    success: false,
    message,
    error,
  });
};

// EXPORT BOTH FUNCTIONS
module.exports = {
  sendSuccess,
  sendError,
};
