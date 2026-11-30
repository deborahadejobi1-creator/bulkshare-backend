
const refundService = require("../services/refundService");

// CREATE A REFUND REQUEST
const createRefund = async (req, res) => {
  try {
    const refund = await refundService.createRefund(req.body);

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

// GET ALL REFUND REQUESTS
const getAllRefunds = async (req, res) => {
  try {
    const refunds = await refundService.getAllRefunds();

    res.status(200).json({
      success: true,
      count: refunds.length,
      refunds,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve refund requests",
    });
  }
};

// GET REFUNDS FOR ONE USER
const getUserRefunds = async (req, res) => {
  try {
    const refunds = await refundService.getUserRefunds(
      req.params.userId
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
const updateRefundStatus = async (req, res) => {
  try {
    const refund = await refundService.updateRefundStatus(
      req.params.id,
      req.body.status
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

module.exports = {
  createRefund,
  getAllRefunds,
  getUserRefunds,
  updateRefundStatus,
};
