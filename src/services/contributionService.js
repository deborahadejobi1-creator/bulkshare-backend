
const mongoose = require("mongoose");

const Contribution = require("../models/Contribution");
const Group = require("../models/Group");
const User = require("../models/User");
const Product = require("../models/Product");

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
const getGroupContributions = async (groupId) => {
  if (!mongoose.Types.ObjectId.isValid(groupId)) {
    throw new Error("Invalid group ID");
  }

  const group = await Group.findById(groupId);

  if (!group) {
    throw new Error("Group not found");
  }

  return await Contribution.find({ group: groupId })
    .populate("user", "name email")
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
const updateContribution = async (contributionId, quantity) => {
  if (!mongoose.Types.ObjectId.isValid(contributionId)) {
    throw new Error("Invalid contribution ID");
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new Error("Quantity must be greater than zero");
  }

  const contribution = await Contribution.findById(contributionId);

  if (!contribution) {
    throw new Error("Contribution not found");
  }

  if (contribution.status !== "pending") {
    throw new Error("Only pending contributions can be updated");
  }

  const group = await Group.findById(contribution.group);

  if (!group || group.status !== "open") {
    throw new Error("This group is not open for contribution updates");
  }

  // Recalculate using the original recorded price
  contribution.quantity = quantity;
  contribution.amount = Number(
    (quantity * contribution.unitPrice).toFixed(2)
  );

  await contribution.save();

  return contribution;
};

module.exports = {
  createContribution,
  getGroupContributions,
  getUserContributions,
  updateContribution,
};
