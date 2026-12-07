
const mongoose = require("mongoose");

// Create a schema for group purchase orders
const orderSchema = new mongoose.Schema(
  {
    // Group associated with this order
    group: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      unique: true,
    },

    // Product being purchased
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // User who created the group
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Total quantity being purchased (whole units only)
    quantity: {
      type: Number,
      required: true,
      min: [1, "Order quantity must be at least one"],
      validate: {
        validator: Number.isInteger,
        message: "Order quantity must be a whole number",
      },
    },

    // Product price captured when the order is created
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Total cost of the order
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // Current order status
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "placed",
        "completed",
        "cancelled",
      ],
      default: "pending",
    },

    // Whether members will collect their goods or receive delivery
    fulfillmentMethod: {
      type: String,
      enum: ["collection", "delivery"],
      default: "collection",
    },

    // Progress of collection or delivery
    fulfillmentStatus: {
      type: String,
      enum: [
        "pending",
        "ready",
        "dispatched",
        "collected",
        "delivered",
      ],
      default: "pending",
    },

    // Location where members can collect their goods
    collectionLocation: {
      type: String,
      default: "",
    },

    // Address where the goods should be delivered
    deliveryAddress: {
      type: String,
      default: "",
    },

    // Planned collection or delivery date
    scheduledDate: {
      type: Date,
      default: null,
    },

    // Additional fulfillment instructions
    fulfillmentNotes: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Create and export the Order model
const Order = mongoose.model("Order", orderSchema);

module.exports = Order;
