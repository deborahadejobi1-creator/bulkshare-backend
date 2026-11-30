
const mongoose = require("mongoose");

// Create a schema for refund records
const refundSchema = new mongoose.Schema(
  {
    // Payment being refunded
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      required: true,
    },

    // User requesting the refund
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Amount requested for refund
    amount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    // Reason for the refund
    reason: {
      type: String,
      required: true,
      trim: true,
    },

    // Refund processing status
    status: {
      type: String,
      enum: ["requested", "approved", "rejected", "completed"],
      default: "requested",
    },

    // Date the refund was completed
    refundedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Create and export the Refund model
const Refund = mongoose.model("Refund", refundSchema);

module.exports = Refund;
