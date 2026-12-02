
const orderService = require("../services/orderService");

// HANDLE ORDER ERRORS
const handleOrderError = (error, res, action) => {
  const message = error.message || "An unexpected error occurred";

  // RESOURCE NOT FOUND
  if (
    message.includes("not found")
  ) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  // PERMISSION ERRORS
  if (
    message.includes("authorized") ||
    message.includes("Only the group creator") ||
    message.includes("not a member")
  ) {
    return res.status(403).json({
      success: false,
      message,
    });
  }

  // VALIDATION AND REQUEST ERRORS
  if (
    message.startsWith("Invalid") ||
    message.includes("required") ||
    message.includes("must") ||
    message.includes("already exists") ||
    message.includes("not enough") ||
    message.includes("not reached") ||
    message.includes("not open") ||
    message.includes("no confirmed contributions") ||
    message.includes("Insufficient product stock")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  // UNEXPECTED SERVER ERRORS
  return res.status(500).json({
    success: false,
    message: `Unable to ${action}`,
  });
};

// CREATE AN ORDER
const createOrder = async (req, res) => {
  try {
    const { groupId } = req.body;

    if (!groupId) {
      return res.status(400).json({
        success: false,
        message: "Group ID is required",
      });
    }

    const order = await orderService.createOrder(
      groupId,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order,
    });
  } catch (error) {
    return handleOrderError(error, res, "create order");
  }
};

// GET ALL ORDERS FOR THE LOGGED-IN USER
const getAllOrders = async (req, res) => {
  try {
    const orders = await orderService.getAllOrders(req.user.id);

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    return handleOrderError(error, res, "retrieve orders");
  }
};

// GET ONE ORDER
const getOrderById = async (req, res) => {
  try {
    const order = await orderService.getOrderById(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return handleOrderError(error, res, "retrieve order");
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
};
