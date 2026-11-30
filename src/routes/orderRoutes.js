
const express = require("express");

const {
  createOrder,
  getAllOrders,
  getOrderById,
} = require("../controllers/orderController");

const router = express.Router();

// CREATE AN ORDER
router.post("/", createOrder);

// GET ALL ORDERS
router.get("/", getAllOrders);

// GET ONE ORDER BY ID
router.get("/:id", getOrderById);

module.exports = router;
