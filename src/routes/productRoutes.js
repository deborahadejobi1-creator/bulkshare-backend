
const express = require("express");

// Import product controller functions
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
} = require("../controllers/productController");

// Import product validator
const validateProduct = require("../validators/productValidator");

// Create a router
const router = express.Router();

// CREATE A PRODUCT (validate before controller)
router.post("/", validateProduct, createProduct);

// GET ALL PRODUCTS
router.get("/", getAllProducts);

// GET ONE PRODUCT BY ID
router.get("/:id", getProductById);

// UPDATE A PRODUCT
router.put("/:id", updateProduct);

// Export the router
module.exports = router;
