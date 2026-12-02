
const mongoose = require("mongoose");

const Seller = require("../models/Seller");
const Product = require("../models/Product");

// VALIDATE PRODUCT IDS
const validateProducts = async (products) => {
  if (!Array.isArray(products)) {
    throw new Error("Products must be provided as an array");
  }

  if (
    products.some(
      (id) => !mongoose.Types.ObjectId.isValid(id)
    )
  ) {
    throw new Error("One or more product IDs are invalid");
  }

  // Remove duplicate product IDs.
  const uniqueProducts = [...new Set(products.map(String))];

  if (uniqueProducts.length > 0) {
    const foundProducts = await Product.countDocuments({
      _id: { $in: uniqueProducts },
    });

    if (foundProducts !== uniqueProducts.length) {
      throw new Error("One or more products were not found");
    }
  }

  return uniqueProducts;
};

// CREATE A SELLER
const createSeller = async (sellerData) => {
  const { name, email, phone, address, products } = sellerData;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof phone !== "string" ||
    !phone.trim() ||
    typeof address !== "string" ||
    !address.trim()
  ) {
    throw new Error("Name, phone, and address are required");
  }

  let normalizedEmail;

  if (email !== undefined && email !== null && email !== "") {
    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
      throw new Error("Please provide a valid email address");
    }

    normalizedEmail = email.trim().toLowerCase();
  }

  let validatedProducts = [];

  if (products !== undefined) {
    validatedProducts = await validateProducts(products);
  }

  try {
    return await Seller.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      address: address.trim(),
      products: validatedProducts,
    });
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("A seller with this email already exists");
    }

    throw error;
  }
};

// GET ALL SELLERS
const getAllSellers = async () => {
  return Seller.find()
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

  const allowedFields = [
    "name",
    "email",
    "phone",
    "address",
    "products",
    "isActive",
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      updates[field] = updateData[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new Error("No valid fields provided for update");
  }

  if (
    updates.name !== undefined &&
    (typeof updates.name !== "string" || !updates.name.trim())
  ) {
    throw new Error("Seller name is required");
  }

  if (
    updates.phone !== undefined &&
    (typeof updates.phone !== "string" || !updates.phone.trim())
  ) {
    throw new Error("Seller phone number is required");
  }

  if (
    updates.address !== undefined &&
    (typeof updates.address !== "string" || !updates.address.trim())
  ) {
    throw new Error("Seller address is required");
  }

  if (updates.name !== undefined) {
    updates.name = updates.name.trim();
  }

  if (updates.phone !== undefined) {
    updates.phone = updates.phone.trim();
  }

  if (updates.address !== undefined) {
    updates.address = updates.address.trim();
  }

  if (updates.email !== undefined) {
    if (
      typeof updates.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.email.trim())
    ) {
      throw new Error("Please provide a valid email address");
    }

    updates.email = updates.email.trim().toLowerCase();
  }

  if (
    updates.isActive !== undefined &&
    typeof updates.isActive !== "boolean"
  ) {
    throw new Error("Seller active status must be a Boolean");
  }

  if (updates.products !== undefined) {
    updates.products = await validateProducts(updates.products);
  }

  try {
    const seller = await Seller.findByIdAndUpdate(
      sellerId,
      updates,
      { new: true, runValidators: true }
    ).populate("products", "name price");

    if (!seller) {
      throw new Error("Seller not found");
    }

    return seller;
  } catch (error) {
    if (error.code === 11000) {
      throw new Error("A seller with this email already exists");
    }

    throw error;
  }
};

// EXPORT FUNCTIONS
module.exports = {
  createSeller,
  getAllSellers,
  getSellerById,
  updateSeller,
};
