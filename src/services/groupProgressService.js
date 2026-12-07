
const mongoose = require("mongoose");

const Group = require("../models/Group");
const Contribution = require("../models/Contribution");
const Payment = require("../models/Payment");

// GET PURCHASE GROUP PROGRESS
const getGroupProgress = async (groupId, userId) => {
  // Validate the supplied IDs.
  if (
    !mongoose.Types.ObjectId.isValid(groupId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid group ID or user ID");
  }

  // Find the requested group.
  const group = await Group.findById(groupId)
    .populate("product")
    .populate("createdBy", "name")
    .populate("members", "name");

  if (!group) {
    throw new Error("Group not found");
  }

  // Only group members and the creator can view progress.
  const isCreator =
    group.createdBy._id.toString() === userId.toString();

  const isMember = group.members.some(
    (member) => member._id.toString() === userId.toString()
  );

  if (!isCreator && !isMember) {
    throw new Error(
      "You are not authorized to view this group progress"
    );
  }

  // Retrieve active contributions.
  const contributions = await Contribution.find({
    group: groupId,
    status: { $in: ["pending", "confirmed"] },
  });

  // Calculate quantities reserved by members.
  const reservedQuantity = contributions.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // Calculate quantities belonging to fully paid contributions.
  const confirmedQuantity = contributions
    .filter((item) => item.status === "confirmed")
    .reduce((total, item) => total + item.quantity, 0);

  // Calculate remaining group quantity.
  const remainingQuantity = Math.max(
    group.targetQuantity - reservedQuantity,
    0
  );

  // Calculate percentage of the target reserved.
  const progressPercentage = Math.min(
    Number(
      ((reservedQuantity / group.targetQuantity) * 100).toFixed(2)
    ),
    100
  );

  // Calculate confirmed payment totals.
  const contributionIds = contributions.map(
    (item) => item._id
  );

  const confirmedPayments = await Payment.find({
    contribution: { $in: contributionIds },
    status: "confirmed",
  });

  const totalPaid = confirmedPayments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  // Calculate the expected value of all active contributions.
  const totalExpectedAmount = contributions.reduce(
    (total, item) => total + item.amount,
    0
  );

  return {
    group: {
      id: group._id,
      status: group.status,
      product: group.product,
      createdBy: group.createdBy,
      memberCount: group.members.length,
    },

    progress: {
      targetQuantity: group.targetQuantity,
      reservedQuantity,
      confirmedQuantity,
      remainingQuantity,
      progressPercentage,
    },

    payments: {
      totalExpectedAmount,
      totalPaid: Number(totalPaid.toFixed(2)),
      outstandingAmount: Number(
        Math.max(totalExpectedAmount - totalPaid, 0).toFixed(2)
      ),
    },
  };
};

// EXPORT SERVICE FUNCTION
module.exports = {
  getGroupProgress,
};
