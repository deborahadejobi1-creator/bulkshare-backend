
const mongoose = require("mongoose");

const Notification = require("../models/Notification");
const User = require("../models/User");

// CHECK WHETHER A USER EXISTS
const verifyUserExists = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new Error("Invalid user ID");
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new Error("User not found");
  }

  return user;
};

// CREATE A NOTIFICATION
const createNotification = async (notificationData) => {
  const { recipient, type, message } = notificationData;

  if (!mongoose.Types.ObjectId.isValid(recipient)) {
    throw new Error("Invalid recipient ID");
  }

  const user = await User.findById(recipient);

  if (!user) {
    throw new Error("Notification recipient not found");
  }

  if (
    !type ||
    typeof message !== "string" ||
    !message.trim()
  ) {
    throw new Error("Notification type and message are required");
  }

  return Notification.create({
    ...notificationData,
    message: message.trim(),
  });
};

// GET ALL NOTIFICATIONS FOR A USER
const getUserNotifications = async (userId) => {
  await verifyUserExists(userId);

  return Notification.find({
    recipient: userId,
  }).sort({ createdAt: -1 });
};

// GET UNREAD NOTIFICATIONS COUNT FOR A USER
const getUnreadNotificationCount = async (userId) => {
  await verifyUserExists(userId);

  return Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });
};

// MARK A NOTIFICATION AS READ
const markNotificationAsRead = async (
  notificationId,
  userId
) => {
  if (
    !mongoose.Types.ObjectId.isValid(notificationId) ||
    !mongoose.Types.ObjectId.isValid(userId)
  ) {
    throw new Error("Invalid notification ID or user ID");
  }

  await verifyUserExists(userId);

  const notification = await Notification.findOneAndUpdate(
    {
      _id: notificationId,
      recipient: userId,
    },
    {
      isRead: true,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!notification) {
    throw new Error("Notification not found");
  }

  return notification;
};

// MARK ALL NOTIFICATIONS AS READ
const markAllNotificationsAsRead = async (userId) => {
  await verifyUserExists(userId);

  const result = await Notification.updateMany(
    {
      recipient: userId,
      isRead: false,
    },
    {
      isRead: true,
    }
  );

  return result.modifiedCount;
};

// EXPORT SERVICE FUNCTIONS
module.exports = {
  createNotification,
  getUserNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
