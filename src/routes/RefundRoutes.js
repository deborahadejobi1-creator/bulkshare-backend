
const express = require("express");

const {
  createRefund,
  getAllRefunds,
  getUserRefunds,
  updateRefundStatus,
} = require("../controllers/refundController");

const router = express.Router();

// Submit a refund request
router.post("/", createRefund);

// Get all refund requests
router.get("/", getAllRefunds);

// Get refunds belonging to a user
router.get("/user/:userId", getUserRefunds);

// Update a refund status
router.patch("/:id/status", updateRefundStatus);

module.exports = router;
