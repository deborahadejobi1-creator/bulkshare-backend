
const express = require("express");

const protect = require("../middleware/authMiddleware");
const validateRefund = require("../validators/RefundValidator");

const {
  createRefund,
  getUserRefunds,
  getGroupRefunds,
  updateRefundStatus,
} = require("../controllers/RefundController");

const router = express.Router();

// Require authentication for all refund routes.
router.use(protect);

router.post("/", validateRefund, createRefund);
router.get("/user", getUserRefunds);
router.get("/group/:groupId", getGroupRefunds);
router.patch("/:id/status", updateRefundStatus);

module.exports = router;
