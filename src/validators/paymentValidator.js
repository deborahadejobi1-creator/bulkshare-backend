
const mongoose = require("mongoose");

// VALIDATE PAYMENT CREATION DATA
const validatePayment = (req, res, next) => {
  const { contributionId, amount, paymentMethod } = req.body;

  // Check required fields
  if (
    !contributionId ||
    amount === undefined ||
    !paymentMethod
  ) {
    return res.status(400).json({
      message: "Contribution ID, amount, and payment method are required",
    });
  }

  // Check contribution ID
  if (!mongoose.Types.ObjectId.isValid(contributionId)) {
    return res.status(400).json({
      message: "Invalid contribution ID",
    });
  }

  // Check payment amount
  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      message: "Payment amount must be greater than zero",
    });
  }

  // Check accepted payment methods
  const allowedMethods = [
    "bank_transfer",
    "cash",
    "card",
    "other",
  ];

  if (!allowedMethods.includes(paymentMethod)) {
    return res.status(400).json({
      message: "Invalid payment method",
    });
  }

  // Continue if all checks pass
  next();
};

// EXPORT VALIDATOR
module.exports = validatePayment;
