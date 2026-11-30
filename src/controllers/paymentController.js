
const paymentService = require("../services/paymentService");

// CREATE A PAYMENT RECORD
const createPayment = async (req, res) => {
  try {
    const payment = await paymentService.createPayment({
      ...req.body,
      userId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Payment record created successfully. Awaiting confirmation.",
      payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PAYMENTS FOR A CONTRIBUTION
const getContributionPayments = async (req, res) => {
  try {
    const payments = await paymentService.getContributionPayments(
      req.params.contributionId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PAYMENTS FOR THE LOGGED-IN USER
const getUserPayments = async (req, res) => {
  try {
    const payments = await paymentService.getUserPayments(req.user.id);

    res.status(200).json({
      success: true,
      count: payments.length,
      payments,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// CONFIRM A PAYMENT
const confirmPayment = async (req, res) => {
  try {
    const payment = await paymentService.confirmPayment(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Payment confirmed successfully",
      payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createPayment,
  getContributionPayments,
  getUserPayments,
  confirmPayment,
};
