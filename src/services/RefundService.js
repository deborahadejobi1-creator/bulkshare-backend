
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

  const contribution = await Contribution.findById(
    payment.contribution
  );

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
const createRefund = async ({
  paymentId,
  userId,
  amount,
  reason,
}) => {
  if (
    !mongoose.Types.ObjectId.isValid(paymentId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid payment ID or user ID");
  }

  if (
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    throw new Error("Refund amount must be greater than zero");
  }

  const roundedAmount = Number(amount.toFixed(2));

  if (
    typeof reason !== "string" ||
    reason.trim().length < 5
  ) {
    throw new Error(
      "Refund reason must contain at least 5 characters"
    );
  }

  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new Error("Payment not found");
  }

  // Users can only request refunds for their own payments.
  if (payment.user.toString() !== userId.toString()) {
    throw new Error(
      "You can only request a refund for your own payment"
    );
  }

  if (payment.status !== "confirmed") {
    throw new Error("Only confirmed payments can be refunded");
  }

  if (roundedAmount > payment.amount) {
    throw new Error("Refund amount cannot exceed the payment amount");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  // Include requested, approved and completed refunds.
  const existingRefunds = await Refund.find({
    payment: paymentId,
    status: { $in: ["requested", "approved", "completed"] },
  });

  const alreadyAllocated = existingRefunds.reduce(
    (total, refund) => total + refund.amount,
    0
  );

  const remainingRefundable = Number(
    (payment.amount - alreadyAllocated).toFixed(2)
  );

  if (remainingRefundable <= 0) {
    throw new Error(
      "This payment has no remaining refundable balance"
    );
  }

  if (roundedAmount > remainingRefundable) {
    throw new Error(
      "Requested refund exceeds the remaining refundable balance"
    );
  }

  return Refund.create({
    payment: paymentId,
    user: userId,
    amount: roundedAmount,
    reason: reason.trim(),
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

  return Refund.find({ user: userId })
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
    throw new Error(
      "Only the group creator can view its refund requests"
    );
  }

  const contributions = await Contribution.find({
    group: groupId,
  });

  const contributionIds = contributions.map(
    (item) => item._id
  );

  const payments = await Payment.find({
    contribution: { $in: contributionIds },
  });

  const paymentIds = payments.map((item) => item._id);

  return Refund.find({
    payment: { $in: paymentIds },
  })
    .populate("payment")
    .populate("user", "name email")
    .sort({ createdAt: -1 });
};

// UPDATE REFUND STATUS
const updateRefundStatus = async (
  refundId,
  status,
  requesterId
) => {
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

  // Verify that the requester created the group.
  const { payment, contribution } = await verifyGroupCreator(
    refund.payment,
    requesterId
  );

  const allowedStatuses = [
    "approved",
    "rejected",
    "completed",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid refund status");
  }

  // Enforce the refund approval process.
  if (refund.status === "requested") {
    if (!["approved", "rejected"].includes(status)) {
      throw new Error(
        "A refund must be approved before completion"
      );
    }
  } else if (refund.status === "approved") {
    if (status !== "completed") {
      throw new Error(
        "An approved refund can only be marked completed"
      );
    }
  } else {
    throw new Error(
      "This refund request can no longer be updated"
    );
  }

  refund.status = status;

  if (status === "completed") {
    refund.refundedAt = new Date();
  }

  await refund.save();

  // Recalculate completed refunds after a refund is completed.
  if (status === "completed") {
    const completedRefunds = await Refund.find({
      payment: payment._id,
      status: "completed",
    });

    const totalRefundedForPayment = completedRefunds.reduce(
      (total, item) => total + item.amount,
      0
    );

    // Mark this payment as refunded only when its
    // entire amount has actually been returned.
    if (
      Number(totalRefundedForPayment.toFixed(2)) >=
      Number(payment.amount.toFixed(2))
    ) {
      payment.status = "refunded";
      await payment.save();
    }

    // Calculate completed refunds across every payment
    // belonging to this contribution.
    const contributionPayments = await Payment.find({
      contribution: contribution._id,
    });

    const contributionPaymentIds = contributionPayments.map(
      (item) => item._id
    );

    const allCompletedRefunds = await Refund.find({
      payment: { $in: contributionPaymentIds },
      status: "completed",
    });

    const totalContributionRefunded = allCompletedRefunds.reduce(
      (total, item) => total + item.amount,
      0
    );

    // A contribution is refunded only when its entire
    // expected amount has actually been returned.
    if (
      Number(totalContributionRefunded.toFixed(2)) >=
      Number(contribution.amount.toFixed(2))
    ) {
      contribution.status = "refunded";
      await contribution.save();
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
