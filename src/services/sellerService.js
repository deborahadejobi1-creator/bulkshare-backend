
const mongoose = require("mongoose");

const Seller = require("../models/Seller");
const Product = require("../models/Product");

// CREATE A SELLER
const createSeller = async (sellerData) => {
  const { name, email, phone, address, products } = sellerData;

  if (!name || !phone || !address) {
    throw new Error("Name, phone, and address are required");
  }

  // Check that all supplied product IDs are valid
  if (products && !Array.isArray(products)) {
    throw new Error("Products must be provided as an array");
  }

  if (
    products &&
    products.some((id) => !mongoose.Types.ObjectId.isValid(id))
  ) {
    throw new Error("One or more product IDs are invalid");
  }

  // Confirm that the products exist
  if (products && products.length > 0) {
    const foundProducts = await Product.countDocuments({
      _id: { $in: products },
    });

    if (foundProducts !== new Set(products.map(String)).size) {
      throw new Error("One or more products were not found");
    }
  }

  return await Seller.create({
    name,
    email,
    phone,
    address,
    products,
  });
};

// GET ALL SELLERS
const getAllSellers = async () => {
  return await Seller.find()
    .populate("products", "name price")
    .sort({ createdAt: -1 });
};

// GET ONE SELLER
const getSellerById = async (sellerId) => {
  if (!mongoose.Types.ObjectId.isValid(sellerId)) {
    throw new Error("Invalid seller ID");
  }

  const seller = await Seller.findById(sellerId)
    .populate("products", "name price");

  if (!seller) {
    throw new Error("Seller not found");
  }

  return seller;
};

// UPDATE A SELLER
const updateSeller = async (sellerId, updateData) => {
  if (!mongoose.Types.ObjectId.isValid(sellerId)) {
    throw new Error("Invalid seller ID");
  }

  const allowedFields = ["name", "email", "phone", "address", "products", "isActive"];

  const updates = {};

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      updates[field] = updateData[field];
    }
  }

  if (updates.products !== undefined) {
    if (!Array.isArray(updates.products)) {
      throw new Error("Products must be provided as an array");
    }

    if (
      updates.products.some(
        (id) => !mongoose.Types.ObjectId.isValid(id)
      )
    ) {
      throw new Error("One or more product IDs are invalid");
    }

    const foundProducts = await Product.countDocuments({
      _id: { $in: updates.products },
    });

    if (foundProducts !== new Set(updates.products.map(String)).size) {
      throw new Error("One or more products were not found");
    }
  }

  const seller = await Seller.findByIdAndUpdate(
    sellerId,
    updates,
    { new: true, runValidators: true }
  ).populate("products", "name price");

  if (!seller) {
    throw new Error("Seller not found");
  }

  return seller;
};

// EXPORT FUNCTIONS
module.exports = {
  createSeller,
  getAllSellers,
  getSellerById,
  updateSeller,
};
