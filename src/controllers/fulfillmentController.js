
const fulfillmentService = require("../services/fulfillmentService");

// HANDLE FULFILLMENT ERRORS
const handleFulfillmentError = (error, res, action) => {
  const message = error.message;

  const notFoundErrors = [
    "Order not found",
    "Group not found",
  ];

  const forbiddenErrors = [
    "Only the group creator can update fulfillment details",
    "You are not authorized to view these fulfillment details",
  ];

  const validationErrors = [
    "Invalid order ID",
    "Invalid user ID",
    "Invalid order ID or user ID",
    "Invalid group ID or user ID",
    "Invalid group ID",
    "Cannot update fulfillment for a cancelled order",
    "Invalid fulfillment method",
    "Invalid scheduled date",
    "Collection location must be text",
    "Delivery address must be text",
    "Fulfillment notes must be text",
  ];

  if (notFoundErrors.includes(message)) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  if (forbiddenErrors.includes(message)) {
    return res.status(403).json({
      success: false,
      message,
    });
  }

  if (
    validationErrors.includes(message) ||
    message.startsWith("Status '")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  return res.status(500).json({
    success: false,
    message: `Failed to ${action}`,
  });
};

// UPDATE COLLECTION OR DELIVERY DETAILS
const updateFulfillment = async (req, res) => {
  try {
    const order = await fulfillmentService.updateFulfillment(
      req.params.orderId,
      req.body,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Fulfillment details updated successfully",
      order,
    });
  } catch (error) {
    return handleFulfillmentError(
      error,
      res,
      "update fulfillment details"
    );
  }
};

// GET COLLECTION OR DELIVERY DETAILS
const getFulfillmentDetails = async (req, res) => {
  try {
    const details = await fulfillmentService.getFulfillmentDetails(
      req.params.orderId,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Fulfillment details retrieved successfully",
      fulfillment: details,
    });
  } catch (error) {
    return handleFulfillmentError(
      error,
      res,
      "retrieve fulfillment details"
    );
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  updateFulfillment,
  getFulfillmentDetails,
};
