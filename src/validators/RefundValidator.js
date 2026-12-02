
const mongoose = require("mongoose");

// VALIDATE REFUND REQUEST DATA
const validateRefund = (req, res, next) => {
  const { paymentId, amount, reason } = req.body;

  if (!paymentId || amount === undefined || !reason) {
    return res.status(400).json({
      success: false,
      message: "Payment ID, refund amount, and reason are required",
    });
  }

  if (!mongoose.Types.ObjectId.isValid(paymentId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment ID",
    });
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Refund amount must be greater than zero",
    });
  }

  if (
    typeof reason !== "string" ||
    reason.trim().length < 5
  ) {
    return res.status(400).json({
      success: false,
      message: "Refund reason must contain at least 5 characters",
    });
  }

  next();
};

module.exports = validateRefund;
