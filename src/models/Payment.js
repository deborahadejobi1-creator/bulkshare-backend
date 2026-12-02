
const mongoose = require("mongoose");

// Create a schema for payment records
const paymentSchema = new mongoose.Schema(
  {
    // Contribution this payment is for
    contribution: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Contribution",
      required: true,
    },

    // User who made the payment
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Amount paid
    amount: {
      type: Number,
      required: true,
      min: [0.01, "Payment amount must be greater than zero"],
    },

    // Payment method used
    paymentMethod: {
      type: String,
      enum: ["bank_transfer", "cash", "card", "other"],
      required: true,
    },

    // Transaction reference or receipt reference
    reference: {
      type: String,
      trim: true,
    },

    // Current payment status
    status: {
      type: String,
      enum: ["pending", "confirmed", "failed", "refunded"],
      default: "pending",
    },

    // Date payment was confirmed
    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Improve payment lookup performance
paymentSchema.index({ contribution: 1, createdAt: -1 });
paymentSchema.index({ user: 1, createdAt: -1 });

// Create and export the Payment model
const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;
