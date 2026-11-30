
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Group = require("../models/Group");
const {
  createNotification,
} = require("./notificationService");

// UPDATE COLLECTION OR DELIVERY DETAILS
const updateFulfillment = async (orderId, fulfillmentData) => {
  // Validate order ID
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new Error("Invalid order ID");
  }

  // Find the order
  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  // Prevent updates to cancelled orders
  if (order.status === "cancelled") {
    throw new Error("Cannot update fulfillment for a cancelled order");
  }

  const {
    fulfillmentMethod,
    fulfillmentStatus,
    collectionLocation,
    deliveryAddress,
    scheduledDate,
    fulfillmentNotes,
  } = fulfillmentData;

  // Validate fulfillment method
  if (
    fulfillmentMethod !== undefined &&
    !["collection", "delivery"].includes(fulfillmentMethod)
  ) {
    throw new Error("Invalid fulfillment method");
  }

  // Validate fulfillment status
  const allowedStatuses = [
    "pending",
    "ready",
    "dispatched",
    "collected",
    "delivered",
  ];

  if (
    fulfillmentStatus !== undefined &&
    !allowedStatuses.includes(fulfillmentStatus)
  ) {
    throw new Error("Invalid fulfillment status");
  }

  // Remember the previous status
  const previousStatus = order.fulfillmentStatus;

  // Update supplied fields
  if (fulfillmentMethod !== undefined) {
    order.fulfillmentMethod = fulfillmentMethod;
  }

  if (fulfillmentStatus !== undefined) {
    order.fulfillmentStatus = fulfillmentStatus;
  }

  if (collectionLocation !== undefined) {
    order.collectionLocation = collectionLocation;
  }

  if (deliveryAddress !== undefined) {
    order.deliveryAddress = deliveryAddress;
  }

  if (scheduledDate !== undefined) {
    const parsedDate = new Date(scheduledDate);

    if (Number.isNaN(parsedDate.getTime())) {
      throw new Error("Invalid scheduled date");
    }

    order.scheduledDate = parsedDate;
  }

  if (fulfillmentNotes !== undefined) {
    order.fulfillmentNotes = fulfillmentNotes;
  }

  // Save the updated order
  await order.save();

  // Notify group members when fulfillment status changes
  if (
    fulfillmentStatus !== undefined &&
    fulfillmentStatus !== previousStatus
  ) {
    const group = await Group.findById(order.group);

    if (group) {
      // Collect creator and members without duplicates
      const recipientIds = new Set([
        group.createdBy.toString(),
        ...group.members.map((member) => member.toString()),
      ]);

      // Prepare a notification message
      const messages = {
        ready:
          order.fulfillmentMethod === "collection"
            ? "Your group's order is ready for collection."
            : "Your group's order is ready for delivery.",

        dispatched: "Your group's order has been dispatched.",

        collected: "Your group's order has been collected.",

        delivered: "Your group's order has been delivered.",
      };

      const message = messages[fulfillmentStatus];

      // Send notifications if this status has a message
      if (message) {
        await Promise.allSettled(
          Array.from(recipientIds).map((recipient) =>
            createNotification({
              recipient,
              type: "collection",
              message,
            })
          )
        );
      }
    }
  }

  return order;
};

// GET COLLECTION OR DELIVERY DETAILS
const getFulfillmentDetails = async (orderId) => {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new Error("Invalid order ID");
  }

  const order = await Order.findById(orderId)
    .populate("group")
    .populate("product")
    .populate("createdBy", "name email");

  if (!order) {
    throw new Error("Order not found");
  }

  return {
    orderId: order._id,
    fulfillmentMethod: order.fulfillmentMethod,
    fulfillmentStatus: order.fulfillmentStatus,
    collectionLocation: order.collectionLocation,
    deliveryAddress: order.deliveryAddress,
    scheduledDate: order.scheduledDate,
    fulfillmentNotes: order.fulfillmentNotes,
  };
};

module.exports = {
  updateFulfillment,
  getFulfillmentDetails,
};
