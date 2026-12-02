
const mongoose = require("mongoose");

// Create a schema for order fulfillment
const fulfillmentSchema = new mongoose.Schema(
  {
    // Order being fulfilled
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
    },

    // User responsible for coordinating fulfillment
    handledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Collection or delivery
    fulfillmentMethod: {
      type: String,
      enum: ["collection", "delivery"],
      required: true,
    },

    // Current fulfillment status
    status: {
      type: String,
      enum: ["pending", "processing", "ready", "dispatched", "completed", "cancelled"],
      default: "pending",
    },

    // Collection or delivery location
    address: {
      type: String,
      trim: true,
    },

    // Scheduled collection or delivery date
    scheduledDate: {
      type: Date,
      default: null,
    },

    // Date fulfillment was completed
    completedAt: {
      type: Date,
      default: null,
    },

    // Additional instructions or notes
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Improve fulfillment lookup performance
fulfillmentSchema.index({ handledBy: 1, createdAt: -1 });
fulfillmentSchema.index({ status: 1 });

// Create and export the Fulfillment model
const Fulfillment = mongoose.model("Fulfillment", fulfillmentSchema);

module.exports = Fulfillment;
