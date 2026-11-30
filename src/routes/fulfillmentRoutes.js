
const express = require("express");

const {
  updateFulfillment,
  getFulfillmentDetails,
} = require("../controllers/fulfillmentController");

const router = express.Router();

// UPDATE COLLECTION OR DELIVERY DETAILS
router.patch("/:orderId", updateFulfillment);

// GET COLLECTION OR DELIVERY DETAILS
router.get("/:orderId", getFulfillmentDetails);

module.exports = router;
