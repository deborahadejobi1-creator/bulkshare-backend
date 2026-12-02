
const contributionService = require("../services/contributionService");

// HANDLE CONTRIBUTION ERRORS
const handleContributionError = (res, error) => {
  const message = error.message;

  if (message.includes("not found")) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  if (message.includes("authorized")) {
    return res.status(403).json({
      success: false,
      message,
    });
  }

  if (
    message.includes("Invalid") ||
    message.includes("required") ||
    message.includes("must") ||
    message.includes("already") ||
    message.includes("open") ||
    message.includes("positive") ||
    message.includes("exceeds") ||
    message.includes("Only pending") ||
    message.includes("cannot be updated")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred while processing the contribution",
  });
};

// CREATE A CONTRIBUTION
const createContribution = async (req, res) => {
  try {
    const { groupId, quantity } = req.body;

    if (!groupId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Group ID and quantity are required",
      });
    }

    const contribution = await contributionService.createContribution({
      groupId,
      userId: req.user.id,
      quantity,
    });

    return res.status(201).json({
      success: true,
      message: "Contribution created successfully",
      contribution,
    });
  } catch (error) {
    return handleContributionError(res, error);
  }
};

// GET CONTRIBUTIONS FOR A GROUP
const getGroupContributions = async (req, res) => {
  try {
    const contributions =
      await contributionService.getGroupContributions(
        req.params.groupId,
        req.user.id
      );

    return res.status(200).json({
      success: true,
      count: contributions.length,
      contributions,
    });
  } catch (error) {
    return handleContributionError(res, error);
  }
};

// GET CONTRIBUTIONS FOR THE LOGGED-IN USER
const getUserContributions = async (req, res) => {
  try {
    if (req.params.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to view these contributions",
      });
    }

    const contributions =
      await contributionService.getUserContributions(req.user.id);

    return res.status(200).json({
      success: true,
      count: contributions.length,
      contributions,
    });
  } catch (error) {
    return handleContributionError(res, error);
  }
};

// UPDATE A CONTRIBUTION
const updateContribution = async (req, res) => {
  try {
    const { quantity } = req.body;

    if (quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Quantity is required",
      });
    }

    const contribution = await contributionService.updateContribution(
      req.params.id,
      quantity,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Contribution updated successfully",
      contribution,
    });
  } catch (error) {
    return handleContributionError(res, error);
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createContribution,
  getGroupContributions,
  getUserContributions,
  updateContribution,
};
