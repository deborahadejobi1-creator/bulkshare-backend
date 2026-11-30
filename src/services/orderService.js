
const mongoose = require("mongoose");

const Order = require("../models/Order");
const Group = require("../models/Group");
const Contribution = require("../models/Contribution");

// CREATE AN ORDER FROM GROUP CONTRIBUTIONS
const createOrder = async (groupId) => {
  // Validate group ID
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new Error("Invalid group ID");
  }

  // Find the group
  const group = await Group.findById(groupId);

  if (!group) {
    throw new Error("Group not found");
  }

  if (group.status !== "open") {
    throw new Error("This group is not open for ordering");
  }

  // Prevent duplicate orders
  const existingOrder = await Order.findOne({ group: groupId });

  if (existingOrder) {
    throw new Error("An order already exists for this group");
  }

  // Retrieve active contributions
  const contributions = await Contribution.find({
    group: groupId,
    status: { $ne: "cancelled" },
  });

  if (contributions.length === 0) {
    throw new Error("This group has no active contributions");
  }

  // Calculate total quantity and total amount
  const totalQuantity = contributions.reduce(
    (total, contribution) => total + contribution.quantity,
    0
  );

  const totalAmount = Number(
    contributions
      .reduce((total, contribution) => total + contribution.amount, 0)
      .toFixed(2)
  );

  // Ensure the group's target quantity has been reached
  if (totalQuantity < group.targetQuantity) {
    throw new Error("Group target quantity has not been reached");
  }

  // Retrieve the product
  const product = await mongoose.model("Product").findById(group.product);

  if (!product) {
    throw new Error("Product not found");
  }

  // Calculate the weighted average unit price
  const unitPrice = Number(
    (totalAmount / totalQuantity).toFixed(2)
  );

  // Create the order
  const order = await Order.create({
    group: group._id,
    product: product._id,
    createdBy: group.createdBy,
    quantity: totalQuantity,
    unitPrice,
    totalAmount,
  });

  return order;
};

// GET ALL ORDERS
const getAllOrders = async () => {
  return await Order.find()
    .populate("group")
    .populate("product")
    .populate("createdBy", "name email")
    .sort({ createdAt: -1 });
};

// GET ONE ORDER
const getOrderById = async (orderId) => {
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

  return order;
};

// EXPORT SERVICE FUNCTIONS
module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
};
