
const mongoose = require("mongoose");
const Product = require("../models/Product");

// CREATE A PRODUCT
const createProduct = async (productData) => {
  if (
    !productData ||
    typeof productData !== "object" ||
    Array.isArray(productData)
  ) {
    throw new Error("Valid product data is required");
  }

  const {
    name,
    description,
    price,
    availableQuantity,
  } = productData;

  if (
    name === undefined ||
    description === undefined ||
    price === undefined ||
    availableQuantity === undefined
  ) {
    throw new Error(
      "Name, description, price, and available quantity are required"
    );
  }

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    throw new Error("Product name and description must be valid text");
  }

  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    throw new Error("Product price must be greater than zero");
  }

  if (
    !Number.isInteger(availableQuantity) ||
    availableQuantity < 0
  ) {
    throw new Error("Available quantity must be a non-negative whole number");
  }

  return Product.create({
    ...productData,
    name: name.trim(),
    description: description.trim(),
  });
};

// GET ALL PRODUCTS
const getAllProducts = async () => {
  return Product.find().sort({ createdAt: -1 });
};

// GET ONE PRODUCT
const getProductById = async (productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID");
  }

  const product = await Product.findById(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// UPDATE A PRODUCT
const updateProduct = async (productId, updateData) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID");
  }

  if (
    !updateData ||
    typeof updateData !== "object" ||
    Array.isArray(updateData)
  ) {
    throw new Error("Valid product update data is required");
  }

  const allowedFields = [
    "name",
    "description",
    "price",
    "availableQuantity",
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
    throw new Error("Product name cannot be empty");
  }

  if (
    updates.description !== undefined &&
    (typeof updates.description !== "string" ||
      !updates.description.trim())
  ) {
    throw new Error("Product description cannot be empty");
  }

  if (
    updates.price !== undefined &&
    (typeof updates.price !== "number" ||
      !Number.isFinite(updates.price) ||
      updates.price <= 0)
  ) {
    throw new Error("Product price must be greater than zero");
  }

  if (
    updates.availableQuantity !== undefined &&
    (!Number.isInteger(updates.availableQuantity) ||
      updates.availableQuantity < 0)
  ) {
    throw new Error("Available quantity must be a non-negative whole number");
  }

  if (updates.name !== undefined) {
    updates.name = updates.name.trim();
  }

  if (updates.description !== undefined) {
    updates.description = updates.description.trim();
  }

  const product = await Product.findByIdAndUpdate(
    productId,
    updates,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// DELETE A PRODUCT
const deleteProduct = async (productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new Error("Invalid product ID");
  }

  const product = await Product.findByIdAndDelete(productId);

  if (!product) {
    throw new Error("Product not found");
  }

  return product;
};

// EXPORT PRODUCT SERVICE FUNCTIONS
module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
