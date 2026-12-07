const groupProgressService = require("../services/groupProgressService");

const getGroupProgress = async (req, res) => {
  try {
    const progress = await groupProgressService.getGroupProgress(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Group progress retrieved successfully",
      data: progress,
    });
  } catch (error) {
    const statusCode =
      error.message === "Group not found"
        ? 404
        : error.message.includes("authorized")
          ? 403
          : error.message.includes("Invalid")
            ? 400
            : 500;

    return res.status(statusCode).json({
      success: false,
      message:
        statusCode === 500
          ? "Unable to retrieve group progress"
          : error.message,
    });
  }
};

module.exports = { getGroupProgress };