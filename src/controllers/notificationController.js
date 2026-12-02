
const {
  createNotification,
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} = require("../services/notificationService");

// HANDLE NOTIFICATION ERRORS
const handleError = (res, error) => {
  let statusCode = 500;

  const message = error.message || "An unexpected error occurred";

  if (message.includes("not found")) {
    statusCode = 404;
  } else if (
    message.includes("Invalid") ||
    message.includes("required")
  ) {
    statusCode = 400;
  } else if (
    message.includes("authorized") ||
    message.includes("permission")
  ) {
    statusCode = 403;
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

// CREATE A NOTIFICATION
const create = async (req, res) => {
  try {
    const notification = await createNotification({
      ...req.body,
      recipient: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Notification created successfully",
      notification,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET LOGGED-IN USER NOTIFICATIONS
const getAll = async (req, res) => {
  try {
    const notifications = await getUserNotifications(req.user.id);

    return res.status(200).json({
      success: true,
      count: notifications.length,
      notifications,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// GET UNREAD NOTIFICATIONS COUNT
const getUnreadCount = async (req, res) => {
  try {
    const count = await getUnreadNotificationCount(req.user.id);

    return res.status(200).json({
      success: true,
      count,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// MARK A NOTIFICATION AS READ
const markAsRead = async (req, res) => {
  try {
    const notification = await markNotificationAsRead(
      req.params.id,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Notification marked as read successfully",
      notification,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// MARK ALL LOGGED-IN USER NOTIFICATIONS AS READ
const markAllAsRead = async (req, res) => {
  try {
    const modifiedCount = await markAllNotificationsAsRead(req.user.id);

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read successfully",
      modifiedCount,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  create,
  getAll,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
};
