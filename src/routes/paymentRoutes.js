
const express = require("express");

const protect = require("../middleware/authMiddleware");
const validatePayment = require("../validators/paymentValidator");

const {
  createPayment,
  getContributionPayments,
  getUserPayments,
  confirmPayment,
} = require("../controllers/paymentController");

const router = express.Router();

router.use(protect);

router.post("/", validatePayment, createPayment);
router.get("/contribution/:contributionId", getContributionPayments);
router.get("/user", getUserPayments);
router.patch("/:id/confirm", confirmPayment);

module.exports = router;
