
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createRefund,
  getUserRefunds,
  getGroupRefunds,
  updateRefundStatus,
} = require("../controllers/RefundController");

const router = express.Router();

router.use(protect);

router.post("/", createRefund);
router.get("/user", getUserRefunds);
router.get("/group/:groupId", getGroupRefunds);
router.patch("/:id/status", updateRefundStatus);

module.exports = router;
