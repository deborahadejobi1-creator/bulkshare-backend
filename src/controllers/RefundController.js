// Import the refund service
const refundService = require("../services/RefundService");

// CREATE A REFUND REQUEST
const createRefund = async (req, res) => {
  try {
    const refund = await refundService.createRefund({
      ...req.body,
      userId: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Refund request submitted successfully",
      refund,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET REFUNDS BELONGING TO THE LOGGED-IN USER
const getUserRefunds = async (req, res) => {
  try {
    const refunds = await refundService.getUserRefunds(
      req.user.id
    );

    res.status(200).json({
      success: true,
      count: refunds.length,
      refunds,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET REFUNDS FOR A GROUP
// Only the group creator can view these refunds
const getGroupRefunds = async (req, res) => {
  try {
    const refunds = await refundService.getGroupRefunds(
      req.params.groupId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      count: refunds.length,
      refunds,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE REFUND STATUS
// Only the group creator can approve or reject a request
const updateRefundStatus = async (req, res) => {
  try {
    const refund = await refundService.updateRefundStatus(
      req.params.id,
      req.body.status,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Refund status updated successfully",
      refund,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createRefund,
  getUserRefunds,
  getGroupRefunds,
  updateRefundStatus,
};