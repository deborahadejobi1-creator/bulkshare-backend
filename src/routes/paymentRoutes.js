
const express = require("express");

const { protect } = require("../middleware/authMiddleware");
const validatePayment = require("../validators/paymentValidator");

const {
  createPayment,
  getContributionPayments,
  getUserPayments,
  confirmPayment,
} = require("../controllers/paymentController");

const router = express.Router();

// All payment routes require authentication.
router.use(protect);

// Create a payment record after validating the submitted details.
router.post("/", validatePayment, createPayment);

// Get payments for a contribution.
router.get("/contribution/:contributionId", getContributionPayments);

// Get the logged-in user's payments.
router.get("/user", getUserPayments);

// Confirm a payment after verification by the group creator.
router.patch("/:id/confirm", confirmPayment);

module.exports = router;
