
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const validateProduct = require("../validators/productValidator");

const router = express.Router();

// PUBLIC ROUTES
router.get("/", getAllProducts);
router.get("/:id", getProductById);

// PROTECTED ROUTES
router.post("/", protect, validateProduct, createProduct);
router.put("/:id", protect, updateProduct);
router.delete("/:id", protect, deleteProduct);

module.exports = router;
