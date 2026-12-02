
const mongoose = require("mongoose");

const Contribution = require("../models/Contribution");
const Group = require("../models/Group");
const User = require("../models/User");
const Product = require("../models/Product");
const Payment = require("../models/Payment");

// GET TOTAL ACTIVE CONTRIBUTION QUANTITY FOR A GROUP
const getActiveContributionQuantity = async (groupId, excludeId = null) => {
  const query = {
    group: groupId,
    status: { $in: ["pending", "confirmed"] },
  };

  // Exclude a contribution when checking an update
  if (excludeId) {
    query._id = { $ne: excludeId };
  }

  const contributions = await Contribution.find(query);

  return contributions.reduce(
    (total, contribution) => total + contribution.quantity,
    0
  );
};

// CREATE A CONTRIBUTION
const createContribution = async ({ groupId, userId, quantity }) => {
  if (
    !mongoose.Types.ObjectId.isValid(groupId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid group ID or user ID");
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Quantity must be greater than zero");
  }

  const group = await Group.findById(groupId);

  if (!group) {
    throw new Error("Group not found");
  }

  if (group.status !== "open") {
    throw new Error("This group is not open for contributions");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  const isMember = group.members.some(
    (memberId) => memberId.toString() === userId.toString()
  );

  if (!isMember) {
    throw new Error("User must join the group before contributing");
  }

  const product = await Product.findById(group.product);

  if (!product) {
    throw new Error("Product not found");
  }

  const existingContribution = await Contribution.findOne({
    group: groupId,
    user: userId,
  });

  if (existingContribution) {
    throw new Error("This user already has a contribution for this group");
  }

  // Check the group's remaining quantity
  const currentQuantity = await getActiveContributionQuantity(groupId);

  if (currentQuantity + quantity > group.targetQuantity) {
    throw new Error(
      `Contribution exceeds the remaining group quantity of ${
        group.targetQuantity - currentQuantity
      }`
    );
  }

  // Record the product price at the time of contribution
  const unitPrice = product.price;
  const amount = Number((quantity * unitPrice).toFixed(2));

  return await Contribution.create({
    group: groupId,
    user: userId,
    quantity,
    unitPrice,
    amount,
  });
};

// GET ALL CONTRIBUTIONS FOR A GROUP
const getGroupContributions = async (groupId, requesterId) => {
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

  const isCreator =
    group.createdBy.toString() === requesterId.toString();

  const isMember = group.members.some(
    (memberId) => memberId.toString() === requesterId.toString()
  );

  if (!isCreator && !isMember) {
    throw new Error("You are not authorized to view these contributions");
  }

  return await Contribution.find({ group: groupId })
    .populate("user", "name")
    .sort({ createdAt: -1 });
};

// GET ALL CONTRIBUTIONS FOR A USER
const getUserContributions = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  return await Contribution.find({ user: userId })
    .populate("group")
    .sort({ createdAt: -1 });
};

// UPDATE A CONTRIBUTION
const updateContribution = async (contributionId, quantity, requesterId) => {
  if (
    !mongoose.Types.ObjectId.isValid(contributionId) ||
    !mongoose.Types.ObjectId.isValid(requesterId)
  ) {
    throw new Error("Invalid contribution ID or user ID");
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Quantity must be greater than zero");
  }

  const contribution = await Contribution.findById(contributionId);

  if (!contribution) {
    throw new Error("Contribution not found");
  }

  // Only the user who owns the contribution can update it
  if (contribution.user.toString() !== requesterId.toString()) {
    throw new Error("You are not authorized to update this contribution");
  }

  if (contribution.status !== "pending") {
    throw new Error("Only pending contributions can be updated");
  }

  const group = await Group.findById(contribution.group);

  if (!group || group.status !== "open") {
    throw new Error("This group is not open for contribution updates");
  }

  // Prevent changes that could make existing payment records inconsistent.
  const existingPayments = await Payment.findOne({
    contribution: contributionId,
    status: { $in: ["pending", "confirmed"] },
  });

  if (existingPayments) {
    throw new Error(
      "Contribution cannot be updated because active payment records already exist"
    );
  }

  // Check the remaining quantity, excluding this contribution
  const otherContributions = await getActiveContributionQuantity(
    contribution.group,
    contributionId
  );

  if (otherContributions + quantity > group.targetQuantity) {
    throw new Error(
      `Updated contribution exceeds the remaining group quantity of ${
        group.targetQuantity - otherContributions
      }`
    );
  }

  // Recalculate using the original recorded price
  contribution.quantity = quantity;
  contribution.amount = Number(
    (quantity * contribution.unitPrice).toFixed(2)
  );

  await contribution.save();

  return contribution;
};

// EXPORT SERVICE FUNCTIONS
module.exports = {
  createContribution,
  getGroupContributions,
  getUserContributions,
  updateContribution,
};
