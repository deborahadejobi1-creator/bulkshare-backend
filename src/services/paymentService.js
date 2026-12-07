
const mongoose = require("mongoose");

const Payment = require("../models/Payment");
const Contribution = require("../models/Contribution");
const User = require("../models/User");
const Group = require("../models/Group");
const notificationService = require("./notificationService");

// CREATE A PAYMENT RECORD
const createPayment = async ({
  contributionId,
  userId,
  amount,
  paymentMethod,
  reference,
}) => {
  if (
    !mongoose.Types.ObjectId.isValid(contributionId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid contribution ID or user ID");
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Payment amount must be greater than zero");
  }

  const contribution = await Contribution.findById(contributionId);

  if (!contribution) {
    throw new Error("Contribution not found");
  }

  if (contribution.user.toString() !== userId.toString()) {
    throw new Error(
      "You are not authorized to submit payments for another user's contribution"
    );
  }

  if (contribution.status !== "pending") {
    throw new Error(
      "Contribution is not pending and cannot receive payments"
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const previousPayments = await Payment.find({
    contribution: contributionId,
    status: { $in: ["pending", "confirmed"] },
  });

  const alreadyAllocated = previousPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  const remainingAmount = Number(
    (contribution.amount - alreadyAllocated).toFixed(2)
  );

  if (remainingAmount <= 0) {
    throw new Error("This contribution has already been fully paid");
  }

  if (amount > remainingAmount) {
    throw new Error(
      `Payment exceeds the remaining contribution balance of ${remainingAmount}`
    );
  }

  return await Payment.create({
    contribution: contributionId,
    user: userId,
    amount,
    paymentMethod,
    reference,
  });
};

// GET PAYMENTS FOR A CONTRIBUTION
const getContributionPayments = async (contributionId, requesterId) => {
  if (
    !mongoose.Types.ObjectId.isValid(contributionId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid contribution ID or user ID");
  }

  const contribution = await Contribution.findById(contributionId);

  if (!contribution) {
    throw new Error("Contribution not found");
  }

  const group = await Group.findById(contribution.group);

  if (!group) {
    throw new Error("Related group not found");
  }

  const isContributionOwner =
    contribution.user.toString() === requesterId.toString();

  const isGroupCreator =
    group.createdBy.toString() === requesterId.toString();

  if (!isContributionOwner && !isGroupCreator) {
    throw new Error("You are not authorized to view these payments");
  }

  return await Payment.find({ contribution: contributionId })
    .sort({ createdAt: -1 });
};

// GET PAYMENTS FOR A USER
const getUserPayments = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  return await Payment.find({ user: userId })
    .populate("contribution")
    .sort({ createdAt: -1 });
};

// CONFIRM A PAYMENT
const confirmPayment = async (paymentId, verifierId) => {
  if (
    !mongoose.Types.ObjectId.isValid(paymentId) ||
    !mongoose.Types.ObjectId.isValid(verifierId)
  ) {
    throw new Error("Invalid payment ID or user ID");
  }

  const verifier = await User.findById(verifierId);

  if (!verifier) {
    throw new Error("User not found");
  }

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

  // Only the group creator can confirm payments.
  if (group.createdBy.toString() !== verifierId.toString()) {
    throw new Error("Only the group creator can confirm this payment");
  }

  if (payment.status !== "pending") {
    throw new Error("Only pending payments can be confirmed");
  }

  if (contribution.status !== "pending") {
    throw new Error(
      "Contribution is not pending and can no longer receive confirmation"
    );
  }

  // Calculate previously confirmed payments.
  const previousConfirmedPayments = await Payment.find({
    contribution: contribution._id,
    status: "confirmed",
  });

  const alreadyConfirmed = previousConfirmedPayments.reduce(
    (total, item) => total + item.amount,
    0
  );

  const remainingBalance = Number(
    (contribution.amount - alreadyConfirmed).toFixed(2)
  );

  if (payment.amount > remainingBalance) {
    throw new Error(
      "Payment exceeds the remaining contribution balance"
    );
  }

  // Confirm the payment.
  payment.status = "confirmed";
  payment.paidAt = new Date();

  await payment.save();

  // Calculate the total amount confirmed so far.
  const totalPaid = Number(
    (alreadyConfirmed + payment.amount).toFixed(2)
  );

  // Mark the contribution as confirmed when fully paid.
  if (totalPaid >= contribution.amount) {
    contribution.status = "confirmed";
    await contribution.save();
  }

  // Notify the person who made the contribution.
  // Notification failure must not undo a confirmed payment.
  await Promise.allSettled([
    notificationService.createNotification({
      recipient: contribution.user,
      type: "payment_confirmation",
      message:
        `Your payment of ₦${payment.amount.toLocaleString("en-NG")} ` +
        `has been confirmed for your group contribution.`,
    }),
  ]);

  return payment;
};

// EXPORT SERVICE FUNCTIONS
module.exports = {
  createPayment,
  getContributionPayments,
  getUserPayments,
  confirmPayment,
};
