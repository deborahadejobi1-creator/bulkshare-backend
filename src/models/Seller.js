
const mongoose = require("mongoose");

// Create a schema for sellers
const sellerSchema = new mongoose.Schema(
  {
    // Seller's business or contact name
    name: {
      type: String,
      required: true,
      trim: true,
    },

    // Seller's email address
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },

    // Seller's phone number
    phone: {
      type: String,
      required: true,
      trim: true,
    },

    // Seller's business address
    address: {
      type: String,
      required: true,
      trim: true,
    },

    // Products supplied by this seller
    products: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
      },
    ],

    // Whether the seller is currently active
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create and export the Seller model
const Seller = mongoose.model("Seller", sellerSchema);

module.exports = Seller;
