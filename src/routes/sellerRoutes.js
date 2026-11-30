
const express = require("express");

const {
  createSeller,
  getAllSellers,
  getSellerById,
  updateSeller,
} = require("../controllers/sellerController");

const router = express.Router();

// Create a seller
router.post("/", createSeller);

// Get all sellers
router.get("/", getAllSellers);

// Get one seller
router.get("/:id", getSellerById);

// Update a seller
router.put("/:id", updateSeller);

module.exports = router;
