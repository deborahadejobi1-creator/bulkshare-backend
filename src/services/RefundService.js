
const mongoose = require("mongoose");

const Refund = require("../models/Refund");
const Payment = require("../models/Payment");
const Contribution = require("../models/Contribution");
const Group = require("../models/Group");
const User = require("../models/User");

// CHECK WHETHER A USER CREATED THE GROUP
const verifyGroupCreator = async (paymentId, userId) => {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new Error("Payment not found");
  }

  const contribution = await Contribution.findById(payment.contribution);

  if (!contribution) {
    throw new Error("Related contribution not found");
  }

  const group = await Group.findById(contribution.group);

  if (!group) {
    throw new Error("Related group not found");
  }

  if (group.createdBy.toString() !== userId.toString()) {
    throw new Error("Only the group creator can manage this refund");
  }

  return { payment, contribution, group };
};

// CREATE A REFUND REQUEST
const createRefund = async ({ paymentId, userId, amount, reason }) => {
  if (
    !mongoose.Types.ObjectId.isValid(paymentId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid payment ID or user ID");
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Refund amount must be greater than zero");
  }

  if (!reason || !reason.trim()) {
    throw new Error("A refund reason is required");
  }

  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new Error("Payment not found");
  }

  if (payment.user.toString() !== userId.toString()) {
    throw new Error("You can only request a refund for your own payment");
  }

  if (payment.status !== "confirmed") {
    throw new Error("Only confirmed payments can be refunded");
  }

  if (amount > payment.amount) {
    throw new Error("Refund amount cannot exceed the payment amount");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const existingRefunds = await Refund.find({
    payment: paymentId,
    status: { $in: ["requested", "approved", "completed"] },
  });

  const alreadyRequested = existingRefunds.reduce(
    (total, refund) => total + refund.amount,
    0
  );

  const remainingRefundable = Number(
    (payment.amount - alreadyRequested).toFixed(2)
  );

  if (amount > remainingRefundable) {
    throw new Error("Requested refunds exceed the refundable balance");
  }

  return await Refund.create({
    payment: paymentId,
    user: userId,
    amount,
    reason,
  });
};

// GET REFUNDS FOR A USER
const getUserRefunds = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  return await Refund.find({ user: userId })
    .populate("payment")
    .sort({ createdAt: -1 });
};

// GET REFUNDS FOR A GROUP
const getGroupRefunds = async (groupId, requesterId) => {
  if (
    !mongoose.Types.ObjectId.isValid(groupId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid group ID or user ID");
  }

  const group = await Group.findById(groupId);

  if (!group) {
    throw new Error("Group not found");
  }

  if (group.createdBy.toString() !== requesterId.toString()) {
    throw new Error("Only the group creator can view its refund requests");
  }

  // Find contributions belonging to this group.
  const contributions = await Contribution.find({ group: groupId });
  const contributionIds = contributions.map((item) => item._id);

  // Find payments belonging to those contributions.
  const payments = await Payment.find({
    contribution: { $in: contributionIds },
  });
  const paymentIds = payments.map((item) => item._id);

  return await Refund.find({
    payment: { $in: paymentIds },
  })
    .populate("payment")
    .populate("user", "name email")
    .sort({ createdAt: -1 });
};

// UPDATE REFUND STATUS
const updateRefundStatus = async (refundId, status, requesterId) => {
  if (
    !mongoose.Types.ObjectId.isValid(refundId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid refund ID or user ID");
  }

  const refund = await Refund.findById(refundId);

  if (!refund) {
    throw new Error("Refund not found");
  }

  // Confirm that the requester created the group.
  await verifyGroupCreator(refund.payment, requesterId);

  const allowedStatuses = ["approved", "rejected", "completed"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid refund status");
  }

  // A new request can only be approved or rejected.
  if (
    refund.status === "requested" &&
    !["approved", "rejected"].includes(status)
  ) {
    throw new Error("A refund must be approved before completion");
  }

  // An approved request can only be marked completed.
  if (
    refund.status === "approved" &&
    status !== "completed"
  ) {
    throw new Error("An approved refund can only be marked completed");
  }

  if (refund.status !== "requested" && refund.status !== "approved") {
    throw new Error("This refund request can no longer be updated");
  }

  refund.status = status;

  if (status === "completed") {
    // Only mark completed after the money has actually been returned.
    refund.refundedAt = new Date();
  }

  await refund.save();

  // Mark payment as refunded only when its entire amount is returned.
  if (status === "completed") {
    const completedRefunds = await Refund.find({
      payment: refund.payment,
      status: "completed",
    });

    const totalRefunded = completedRefunds.reduce(
      (total, item) => total + item.amount,
      0
    );

    const payment = await Payment.findById(refund.payment);

    if (payment && totalRefunded >= payment.amount) {
      payment.status = "refunded";
      await payment.save();
    }
  }

  return refund;
};

// EXPORT FUNCTIONS
module.exports = {
  createRefund,
  getUserRefunds,
  getGroupRefunds,
  updateRefundStatus,
};
