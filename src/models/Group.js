
const mongoose = require("mongoose");

// CREATE A SCHEMA FOR GROUP PURCHASES
const groupSchema = new mongoose.Schema(
  {
    // Product being purchased by the group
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

    // Users who have joined the group
    members: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Target quantity the group wants to purchase
    targetQuantity: {
      type: Number,
      required: true,
      min: [0.01, "Target quantity must be greater than zero"],
    },

    // Current group status
    status: {
      type: String,
      enum: ["open", "closed", "completed", "cancelled"],
      default: "open",
    },
  },
  {
    timestamps: true,
  }
);

// CREATE AND EXPORT THE GROUP MODEL
const Group = mongoose.model("Group", groupSchema);

module.exports = Group;
