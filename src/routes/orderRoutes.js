const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createOrder,
  getAllOrders,
  getOrderById,
} = require("../controllers/orderController");

const router = express.Router();

// All order routes require authentication.
router.use(protect);

// CREATE AN ORDER
router.post("/", createOrder);

// GET ALL ORDERS AVAILABLE TO THE LOGGED-IN USER
router.get("/", getAllOrders);

// GET ONE ORDER BY ID
router.get("/:id", getOrderById);

module.exports = router;