
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Group = require("../models/Group");
const Contribution = require("../models/Contribution");
const Product = require("../models/Product");

// CREATE AN ORDER FROM CONFIRMED GROUP CONTRIBUTIONS
const createOrder = async (groupId, requesterId) => {
  if (
    !mongoose.Types.ObjectId.isValid(groupId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid group ID or user ID");
  }

  // Start a database session for the transaction.
  const session = await mongoose.startSession();

  let createdOrder;

  try {
    await session.withTransaction(async () => {
      // Retrieve the group.
      const group = await Group.findById(groupId).session(session);

      if (!group) {
        throw new Error("Group not found");
      }

      // Only the group creator can create its order.
      if (group.createdBy.toString() !== requesterId.toString()) {
        throw new Error("Only the group creator can create an order");
      }

      if (group.status !== "open") {
        throw new Error("This group is not open for ordering");
      }

      // Prevent duplicate orders.
      const existingOrder = await Order.findOne({
        group: groupId,
      }).session(session);

      if (existingOrder) {
        throw new Error("An order already exists for this group");
      }

      // Retrieve only fully paid contributions.
      const contributions = await Contribution.find({
        group: groupId,
        status: "confirmed",
      }).session(session);

      if (contributions.length === 0) {
        throw new Error("This group has no confirmed contributions");
      }

      // Calculate total confirmed quantity.
      const totalQuantity = contributions.reduce(
        (total, contribution) => total + contribution.quantity,
        0
      );

      // Calculate total confirmed contribution amount.
      const totalAmount = Number(
        contributions
          .reduce((total, contribution) => total + contribution.amount, 0)
          .toFixed(2)
      );

      // Ensure the group target has been reached.
      if (totalQuantity < group.targetQuantity) {
        throw new Error(
          "Group target quantity has not been reached through confirmed contributions"
        );
      }

      // Retrieve the product.
      const product = await Product.findById(group.product).session(session);

      if (!product) {
        throw new Error("Product not found");
      }

      // Calculate the weighted average unit price.
      const unitPrice = Number(
        (totalAmount / totalQuantity).toFixed(2)
      );

      // Close the group only if it is still open.
      // This helps prevent two requests from creating orders
      // for the same group at the same time.
      const closedGroup = await Group.findOneAndUpdate(
        {
          _id: groupId,
          createdBy: requesterId,
          status: "open",
        },
        {
          $set: { status: "closed" },
        },
        {
          new: true,
          session,
        }
      );

      if (!closedGroup) {
        throw new Error("This group is no longer open for ordering");
      }

      // Deduct stock only if enough product quantity remains.
      // The stock update is atomic.
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: product._id,
          availableQuantity: { $gte: totalQuantity },
        },
        {
          $inc: { availableQuantity: -totalQuantity },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedProduct) {
        throw new Error("Insufficient product stock for this order");
      }

      // Create the order.
      const orders = await Order.create(
        [
          {
            group: group._id,
            product: product._id,
            createdBy: group.createdBy,
            quantity: totalQuantity,
            unitPrice,
            totalAmount,
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return createdOrder;
  } finally {
    // Always end the database session.
    await session.endSession();
  }
};

// GET ORDERS BELONGING TO THE USER'S GROUPS
const getAllOrders = async (requesterId) => {
  if (!mongoose.Types.ObjectId.isValid(requesterId)) {
    throw new Error("Invalid user ID");
  }

  // Find groups where the user is either a member or creator.
  const userGroups = await Group.find({
    $or: [
      { members: requesterId },
      { createdBy: requesterId },
    ],
  }).select("_id");

  const groupIds = userGroups.map((group) => group._id);

  return await Order.find({
    group: { $in: groupIds },
  })
    .populate("group")
    .populate("product")
    .populate("createdBy", "name")
    .sort({ createdAt: -1 });
};

// GET ONE ORDER
const getOrderById = async (orderId, requesterId) => {
  if (
    !mongoose.Types.ObjectId.isValid(orderId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid order ID or user ID");
  }

  const order = await Order.findById(orderId)
    .populate("group")
    .populate("product")
    .populate("createdBy", "name");

  if (!order) {
    throw new Error("Order not found");
  }

  if (!order.group) {
    throw new Error("The group associated with this order was not found");
  }

  // Check whether the requester created or joined the group.
  const isCreator =
    order.group.createdBy.toString() === requesterId.toString();

  const isMember = order.group.members.some(
    (member) => member.toString() === requesterId.toString()
  );

  if (!isCreator && !isMember) {
    throw new Error("You are not authorized to view this order");
  }

  return order;
};

// EXPORT SERVICE FUNCTIONS
module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
};
