
const refundService = require("../services/RefundService");

// HANDLE REFUND ERRORS
const handleRefundError = (res, error) => {
  const message = error.message || "An unexpected error occurred";

  if (message.includes("not found")) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  if (
    message.includes("Only the group creator") ||
    message.includes("authorized") ||
    message.includes("belong to you")
  ) {
    return res.status(403).json({
      success: false,
      message,
    });
  }

  if (
    message.includes("Invalid") ||
    message.includes("must") ||
    message.includes("cannot") ||
    message.includes("exceeds") ||
    message.includes("Only confirmed") ||
    message.includes("no longer be updated") ||
    message.includes("no remaining refundable balance") ||
    message.includes("already") ||
    message.includes("can only be marked completed")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred while processing the refund",
  });
};

// CREATE A REFUND REQUEST
const createRefund = async (req, res) => {
  try {
    const refund = await refundService.createRefund({
      ...req.body,
      userId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Refund request submitted successfully",
      refund,
    });
  } catch (error) {
    return handleRefundError(res, error);
  }
};

// GET THE LOGGED-IN USER'S REFUNDS
const getUserRefunds = async (req, res) => {
  try {
    const refunds = await refundService.getUserRefunds(req.user.id);

    return res.status(200).json({
      success: true,
      count: refunds.length,
      refunds,
    });
  } catch (error) {
    return handleRefundError(res, error);
  }
};

// GET REFUNDS FOR A GROUP
const getGroupRefunds = async (req, res) => {
  try {
    const refunds = await refundService.getGroupRefunds(
      req.params.groupId,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      count: refunds.length,
      refunds,
    });
  } catch (error) {
    return handleRefundError(res, error);
  }
};

// UPDATE REFUND STATUS
const updateRefundStatus = async (req, res) => {
  try {
    const refund = await refundService.updateRefundStatus(
      req.params.id,
      req.body.status,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Refund status updated successfully",
      refund,
    });
  } catch (error) {
    return handleRefundError(res, error);
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createRefund,
  getUserRefunds,
  getGroupRefunds,
  updateRefundStatus,
};
