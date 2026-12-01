const orderService = require("../services/orderService");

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
    const statusCode =
      error.message === "Group not found" ||
      error.message === "Product not found"
        ? 404
        : error.message.includes("authorized") ||
          error.message.includes("creator")
        ? 403
        : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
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
    return res.status(400).json({
      success: false,
      message: error.message,
    });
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
    const statusCode =
      error.message === "Order not found"
        ? 404
        : error.message.includes("authorized")
        ? 403
        : 400;

    return res.status(statusCode).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
};