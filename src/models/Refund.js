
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
      min: [0.01, "Refund amount must be greater than zero"],
    },

    // Reason for the refund
    reason: {
      type: String,
      required: true,
      trim: true,
      minlength: [5, "Please provide a more detailed refund reason"],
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

// Improve refund lookup performance
refundSchema.index({ user: 1, createdAt: -1 });
refundSchema.index({ payment: 1 });

// Create and export the Refund model
const Refund = mongoose.model("Refund", refundSchema);

module.exports = Refund;
