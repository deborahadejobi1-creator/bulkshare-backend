
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  updateFulfillment,
  getFulfillmentDetails,
} = require("../controllers/fulfillmentController");

const router = express.Router();

// Require users to log in before accessing fulfillment routes
router.use(protect);

// UPDATE COLLECTION OR DELIVERY DETAILS
router.patch("/:orderId", updateFulfillment);

// GET COLLECTION OR DELIVERY DETAILS
router.get("/:orderId", getFulfillmentDetails);

module.exports = router;
