
const fulfillmentService = require("../services/fulfillmentService");

// UPDATE COLLECTION OR DELIVERY DETAILS
const updateFulfillment = async (req, res) => {
  try {
    const order = await fulfillmentService.updateFulfillment(
      req.params.orderId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Fulfillment details updated successfully",
      order,
    });
  } catch (error) {
    const clientErrors = [
      "Invalid order ID",
      "Order not found",
      "Cannot update fulfillment for a cancelled order",
      "Invalid fulfillment method",
      "Invalid fulfillment status",
      "Invalid scheduled date",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update fulfillment details",
    });
  }
};

// GET COLLECTION OR DELIVERY DETAILS
const getFulfillmentDetails = async (req, res) => {
  try {
    const details = await fulfillmentService.getFulfillmentDetails(
      req.params.orderId
    );

    res.status(200).json({
      success: true,
      message: "Fulfillment details retrieved successfully",
      fulfillment: details,
    });
  } catch (error) {
    const clientErrors = [
      "Invalid order ID",
      "Order not found",
    ];

    if (clientErrors.includes(error.message)) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to retrieve fulfillment details",
    });
  }
};

module.exports = {
  updateFulfillment,
  getFulfillmentDetails,
};
