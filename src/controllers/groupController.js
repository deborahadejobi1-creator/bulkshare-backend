
const groupService = require("../services/groupService");

// HANDLE GROUP ERRORS
const handleGroupError = (res, error, action) => {
  const message = error.message;

  if (
    message.includes("Invalid") ||
    message.includes("required") ||
    message.includes("positive number") ||
    message.includes("already joined") ||
    message.includes("not open")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  if (message.includes("not found")) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  return res.status(500).json({
    success: false,
    message: `Failed to ${action}`,
  });
};

// CREATE A NEW PURCHASE GROUP
const createGroup = async (req, res) => {
  try {
    const group = await groupService.createGroup({
      ...req.body,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Group created successfully",
      group,
    });
  } catch (error) {
    return handleGroupError(res, error, "create group");
  }
};

// GET ALL PURCHASE GROUPS
const getAllGroups = async (req, res) => {
  try {
    const groups = await groupService.getAllGroups();

    return res.status(200).json({
      success: true,
      message: "Groups retrieved successfully",
      count: groups.length,
      groups,
    });
  } catch (error) {
    return handleGroupError(res, error, "retrieve groups");
  }
};

// GET ONE PURCHASE GROUP BY ID
const getGroupById = async (req, res) => {
  try {
    const group = await groupService.getGroupById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Group retrieved successfully",
      group,
    });
  } catch (error) {
    return handleGroupError(res, error, "retrieve group");
  }
};

// JOIN AN EXISTING PURCHASE GROUP
const joinGroup = async (req, res) => {
  try {
    const group = await groupService.joinGroup(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "You have successfully joined the group",
      group,
    });
  } catch (error) {
    return handleGroupError(res, error, "join group");
  }
};

module.exports = {
  createGroup,
  getAllGroups,
  getGroupById,
  joinGroup,
};
