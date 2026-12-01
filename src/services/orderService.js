
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Group = require("../models/Group");
const Contribution = require("../models/Contribution");

// CREATE AN ORDER FROM GROUP CONTRIBUTIONS
const createOrder = async (groupId, requesterId) => {
  if (
    !mongoose.Types.ObjectId.isValid(groupId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid group ID or user ID");
  }

  const group = await Group.findById(groupId);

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
  const existingOrder = await Order.findOne({ group: groupId });

  if (existingOrder) {
    throw new Error("An order already exists for this group");
  }

  // Retrieve active contributions.
  const contributions = await Contribution.find({
    group: groupId,
    status: { $ne: "cancelled" },
  });

  if (contributions.length === 0) {
    throw new Error("This group has no active contributions");
  }

  // Calculate total quantity and amount.
  const totalQuantity = contributions.reduce(
    (total, contribution) => total + contribution.quantity,
    0
  );

  const totalAmount = Number(
    contributions
      .reduce((total, contribution) => total + contribution.amount, 0)
      .toFixed(2)
  );

  if (totalQuantity < group.targetQuantity) {
    throw new Error("Group target quantity has not been reached");
  }

  const product = await mongoose.model("Product").findById(group.product);

  if (!product) {
    throw new Error("Product not found");
  }

  // Calculate the weighted average unit price.
  const unitPrice = Number(
    (totalAmount / totalQuantity).toFixed(2)
  );

  // Save the order.
  return await Order.create({
    group: group._id,
    product: product._id,
    createdBy: group.createdBy,
    quantity: totalQuantity,
    unitPrice,
    totalAmount,
  });
};

// GET ORDERS BELONGING TO THE USER'S GROUPS
const getAllOrders = async (requesterId) => {
  if (!mongoose.Types.ObjectId.isValid(requesterId)) {
    throw new Error("Invalid user ID");
  }

  // Find groups the user belongs to.
  const userGroups = await Group.find({
    members: requesterId,
  }).select("_id");

  const groupIds = userGroups.map((group) => group._id);

  return await Order.find({
    group: { $in: groupIds },
  })
    .populate("group")
    .populate("product")
    .populate("createdBy", "name email")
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
    .populate("createdBy", "name email");

  if (!order) {
    throw new Error("Order not found");
  }

  // Only group members can view the order.
  const isMember = order.group.members.some(
    (member) => member._id.toString() === requesterId.toString()
  );

  if (!isMember) {
    throw new Error("You are not authorized to view this order");
  }

  return order;
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
};
