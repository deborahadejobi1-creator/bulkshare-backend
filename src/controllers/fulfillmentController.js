
const fulfillmentService = require("../services/fulfillmentService");

// UPDATE COLLECTION OR DELIVERY DETAILS
const updateFulfillment = async (req, res) => {
  try {
    const order = await fulfillmentService.updateFulfillment(
      req.params.orderId,
      req.body,
      req.user.id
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
      "Only the group creator can update fulfillment details",
      "Group not found",
    ];

    if (clientErrors.includes(error.message)) {
      const statusCode = error.message.includes("Only the group creator")
        ? 403
        : error.message === "Group not found"
          ? 404
          : 400;

      return res.status(statusCode).json({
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
      req.params.orderId,
      req.user.id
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
      "Group not found",
      "You are not authorized to view these fulfillment details",
    ];

    if (clientErrors.includes(error.message)) {
      const statusCode =
        error.message.includes("not authorized")
          ? 403
          : error.message === "Group not found"
            ? 404
            : 400;

      return res.status(statusCode).json({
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
