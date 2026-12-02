
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createSeller,
  getAllSellers,
  getSellerById,
  updateSeller,
} = require("../controllers/sellerController");

const router = express.Router();

// Require authentication for seller routes.
router.use(protect);

// CREATE A SELLER
router.post("/", createSeller);

// GET ALL SELLERS
router.get("/", getAllSellers);

// GET ONE SELLER
router.get("/:id", getSellerById);

// UPDATE A SELLER
router.put("/:id", updateSeller);

module.exports = router;
