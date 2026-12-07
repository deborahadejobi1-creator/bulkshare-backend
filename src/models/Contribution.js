const mongoose = require("mongoose");

// CREATE A SCHEMA FOR GROUP MEMBER CONTRIBUTIONS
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

    // Quantity must be a positive whole number
    quantity: {
      type: Number,
      required: true,
      min: [1, "Quantity must be at least one"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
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

// CREATE AND EXPORT THE CONTRIBUTION MODEL
const Contribution = mongoose.model(
  "Contribution",
  contributionSchema
);

module.exports = Contribution;