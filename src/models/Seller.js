
const mongoose = require("mongoose");

// CREATE SELLER SCHEMA
const sellerSchema = new mongoose.Schema(
  {
    // Seller's business or contact name
    name: {
      type: String,
      required: [true, "Seller name is required"],
      trim: true,
    },

    // Seller's email address
    email: {
      type: String,
      lowercase: true,
      trim: true,
      sparse: true,
      unique: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please provide a valid email address",
      ],
    },

    // Seller's phone number
    phone: {
      type: String,
      required: [true, "Seller phone number is required"],
      trim: true,
    },

    // Seller's business address
    address: {
      type: String,
      required: [true, "Seller address is required"],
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

// CREATE AND EXPORT SELLER MODEL
const Seller = mongoose.model("Seller", sellerSchema);

module.exports = Seller;
