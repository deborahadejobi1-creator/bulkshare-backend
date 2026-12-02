
const mongoose = require("mongoose");

// Create a schema for group member contributions
const contributionSchema = new mongoose.Schema(
  {
    // The group this contribution belongs to
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
    },

    // The user making the contribution
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Quantity of the product the member wants
    quantity: {
      type: Number,
      required: true,
      min: [0.01, "Quantity must be greater than zero"],
    },

    // Price per unit at the time of contribution
    unitPrice: {
      type: Number,
      required: true,
      min: [0, "Unit price cannot be negative"],
    },

    // Total amount the member is expected to pay
    amount: {
      type: Number,
      required: true,
      min: [0, "Contribution amount cannot be negative"],
    },

    // Status of the contribution record
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled", "refunded"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate contribution records
// for the same member in one group
contributionSchema.index(
  { group: 1, user: 1 },
  { unique: true }
);

// Create and export the Contribution model
const Contribution = mongoose.model(
  "Contribution",
  contributionSchema
);

module.exports = Contribution;
