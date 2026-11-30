
const contributionService = require("../services/contributionService");

// CREATE A CONTRIBUTION
const createContribution = async (req, res) => {
  try {
    const { groupId, userId, quantity } = req.body;

    if (!groupId || !userId || quantity === undefined) {
      return res.status(400).json({
        success: false,
        message: "Group ID, user ID, and quantity are required",
      });
    }

    const contribution = await contributionService.createContribution({
      groupId,
      userId,
      quantity,
    });

    return res.status(201).json({
      success: true,
      message: "Contribution created successfully",
      contribution,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET CONTRIBUTIONS FOR A GROUP
const getGroupContributions = async (req, res) => {
  try {
    const contributions =
      await contributionService.getGroupContributions(req.params.groupId);

    return res.status(200).json({
      success: true,
      count: contributions.length,
      contributions,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET CONTRIBUTIONS FOR A USER
const getUserContributions = async (req, res) => {
  try {
    const contributions =
      await contributionService.getUserContributions(req.params.userId);

    return res.status(200).json({
      success: true,
      count: contributions.length,
      contributions,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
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
      quantity
    );

    return res.status(200).json({
      success: true,
      message: "Contribution updated successfully",
      contribution,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createContribution,
  getGroupContributions,
  getUserContributions,
  updateContribution,
};
