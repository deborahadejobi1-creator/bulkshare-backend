
const paymentService = require("../services/paymentService");

// HANDLE PAYMENT ERRORS
const handlePaymentError = (res, error) => {
  const message = error.message || "An unexpected error occurred";

  // RESOURCE NOT FOUND
  if (message.toLowerCase().includes("not found")) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  // PERMISSION ERRORS
  if (
    message.includes("authorized") ||
    message.includes("Only the group creator") ||
    message.includes("belong to you") ||
    message.includes("permission")
  ) {
    return res.status(403).json({
      success: false,
      message,
    });
  }

  // VALIDATION AND REQUEST ERRORS
  if (
    message.includes("Invalid") ||
    message.includes("must") ||
    message.includes("exceeds") ||
    message.includes("pending") ||
    message.includes("greater than zero") ||
    message.includes("payment method") ||
    message.includes("already") ||
    message.includes("remaining contribution balance") ||
    message.includes("cannot") ||
    message.includes("only be confirmed") ||
    message.includes("Only pending")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  // UNEXPECTED SERVER ERRORS
  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred while processing the payment",
  });
};

// CREATE A PAYMENT RECORD
const createPayment = async (req, res) => {
  try {
    const payment = await paymentService.createPayment({
      ...req.body,
      userId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Payment record created successfully. Awaiting confirmation.",
      payment,
    });
  } catch (error) {
    return handlePaymentError(res, error);
  }
};

// GET PAYMENTS FOR A CONTRIBUTION
const getContributionPayments = async (req, res) => {
  try {
    const payments = await paymentService.getContributionPayments(
      req.params.contributionId,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    return handlePaymentError(res, error);
  }
};

// GET PAYMENTS FOR THE LOGGED-IN USER
const getUserPayments = async (req, res) => {
  try {
    const payments = await paymentService.getUserPayments(req.user.id);

    return res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    return handlePaymentError(res, error);
  }
};

// CONFIRM A PAYMENT
const confirmPayment = async (req, res) => {
  try {
    const payment = await paymentService.confirmPayment(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Payment confirmed successfully",
      payment,
    });
  } catch (error) {
    return handlePaymentError(res, error);
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createPayment,
  getContributionPayments,
  getUserPayments,
  confirmPayment,
};
