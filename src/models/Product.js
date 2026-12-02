
const mongoose = require("mongoose");

// CREATE A SCHEMA FOR FOODSTUFF PRODUCTS
const productSchema = new mongoose.Schema(
  {
    // Name of the foodstuff
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Information about the foodstuff
    description: {
      type: String,
      required: true,
      trim: true,
    },

    // Price of the foodstuff
    price: {
      type: Number,
      required: true,
      min: [0.01, "Price must be greater than zero"],
    },

    // Quantity currently available
    availableQuantity: {
      type: Number,
      required: true,
      min: [0, "Available quantity cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Available quantity must be a whole number",
      },
    },
  },
  {
    timestamps: true,
  }
);

// CREATE AND EXPORT THE PRODUCT MODEL
const Product = mongoose.model("Product", productSchema);

module.exports = Product;
