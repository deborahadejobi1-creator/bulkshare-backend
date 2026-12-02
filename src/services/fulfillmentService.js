
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Group = require("../models/Group");

const {
  createNotification,
} = require("./notificationService");

// CHECK WHETHER A USER CAN ACCESS A GROUP
const checkGroupAccess = async (groupId, userId) => {
  if (
    !mongoose.Types.ObjectId.isValid(groupId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid group ID or user ID");
  }

  const group = await Group.findById(groupId);

  if (!group) {
    throw new Error("Group not found");
  }

  const isCreator =
    group.createdBy.toString() === userId.toString();

  const isMember = group.members.some(
    (member) => member.toString() === userId.toString()
  );

  return { group, isCreator, isMember };
};

// VALIDATE FULFILLMENT STATUS AGAINST METHOD
const validateFulfillmentStatus = (method, status) => {
  const validStatuses = {
    collection: ["pending", "ready", "collected"],
    delivery: ["pending", "ready", "dispatched", "delivered"],
  };

  if (!validStatuses[method]) {
    throw new Error("Invalid fulfillment method");
  }

  if (!validStatuses[method].includes(status)) {
    throw new Error(
      `Status '${status}' is not valid for ${method}`
    );
  }
};

// PREVENT FULFILLMENT STATUS FROM SKIPPING STEPS
const validateStatusTransition = (method, previousStatus, newStatus) => {
  const transitions = {
    collection: {
      pending: ["ready"],
      ready: ["collected"],
      collected: [],
    },

    delivery: {
      pending: ["ready"],
      ready: ["dispatched"],
      dispatched: ["delivered"],
      delivered: [],
    },
  };

  // Keeping the current status is allowed.
  if (previousStatus === newStatus) {
    return;
  }

  const allowedNextStatuses =
    transitions[method]?.[previousStatus];

  if (!allowedNextStatuses?.includes(newStatus)) {
    throw new Error(
      `Status '${newStatus}' cannot follow '${previousStatus}' for ${method}`
    );
  }
};

// UPDATE COLLECTION OR DELIVERY DETAILS
const updateFulfillment = async (
  orderId,
  fulfillmentData,
  requesterId
) => {
  if (
    !mongoose.Types.ObjectId.isValid(orderId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid order ID or user ID");
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  if (order.status === "cancelled") {
    throw new Error(
      "Cannot update fulfillment for a cancelled order"
    );
  }

  const { group, isCreator } = await checkGroupAccess(
    order.group,
    requesterId
  );

  if (!isCreator) {
    throw new Error(
      "Only the group creator can update fulfillment details"
    );
  }

  const {
    fulfillmentMethod,
    fulfillmentStatus,
    collectionLocation,
    deliveryAddress,
    scheduledDate,
    fulfillmentNotes,
  } = fulfillmentData;

  const previousStatus = order.fulfillmentStatus;
  const previousMethod = order.fulfillmentMethod;

  const newMethod =
    fulfillmentMethod ?? previousMethod;

  const newStatus =
    fulfillmentStatus ?? previousStatus;

  // Check that the status is supported by the selected method.
  validateFulfillmentStatus(newMethod, newStatus);

  // Check that the status follows the correct sequence.
  validateStatusTransition(
    newMethod,
    previousStatus,
    newStatus
  );

  // Validate collection and delivery details.
  if (
    collectionLocation !== undefined &&
    typeof collectionLocation !== "string"
  ) {
    throw new Error("Collection location must be text");
  }

  if (
    deliveryAddress !== undefined &&
    typeof deliveryAddress !== "string"
  ) {
    throw new Error("Delivery address must be text");
  }

  if (
    fulfillmentNotes !== undefined &&
    typeof fulfillmentNotes !== "string"
  ) {
    throw new Error("Fulfillment notes must be text");
  }

  // Allow the scheduled date to be cleared with null or an empty string.
  if (scheduledDate !== undefined) {
    if (scheduledDate === null || scheduledDate === "") {
      order.scheduledDate = null;
    } else {
      const parsedDate = new Date(scheduledDate);

      if (Number.isNaN(parsedDate.getTime())) {
        throw new Error("Invalid scheduled date");
      }

      order.scheduledDate = parsedDate;
    }
  }

  // Update fulfillment details.
  order.fulfillmentMethod = newMethod;
  order.fulfillmentStatus = newStatus;

  if (collectionLocation !== undefined) {
    order.collectionLocation = collectionLocation.trim();
  }

  if (deliveryAddress !== undefined) {
    order.deliveryAddress = deliveryAddress.trim();
  }

  if (fulfillmentNotes !== undefined) {
    order.fulfillmentNotes = fulfillmentNotes.trim();
  }

  await order.save();

  // Notify group members when fulfillment status or method changes.
  if (
    newStatus !== previousStatus ||
    newMethod !== previousMethod
  ) {
    const recipientIds = new Set([
      group.createdBy.toString(),
      ...group.members.map((member) => member.toString()),
    ]);

    const messages = {
      ready:
        newMethod === "collection"
          ? "Your group's order is ready for collection."
          : "Your group's order is ready for delivery.",

      dispatched: "Your group's order has been dispatched.",

      collected: "Your group's order has been collected.",

      delivered: "Your group's order has been delivered.",
    };

    const message = messages[newStatus];

    const notificationType =
      newMethod === "delivery" ? "delivery" : "collection";

    if (message) {
      await Promise.allSettled(
        Array.from(recipientIds).map((recipient) =>
          createNotification({
            recipient,
            type: notificationType,
            message,
          })
        )
      );
    }
  }

  return order;
};

// GET COLLECTION OR DELIVERY DETAILS
const getFulfillmentDetails = async (
  orderId,
  requesterId
) => {
  if (
    !mongoose.Types.ObjectId.isValid(orderId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid order ID or user ID");
  }

  const order = await Order.findById(orderId);

  if (!order) {
    throw new Error("Order not found");
  }

  const { isCreator, isMember } = await checkGroupAccess(
    order.group,
    requesterId
  );

  if (!isCreator && !isMember) {
    throw new Error(
      "You are not authorized to view these fulfillment details"
    );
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

// EXPORT FUNCTIONS
module.exports = {
  updateFulfillment,
  getFulfillmentDetails,
};
