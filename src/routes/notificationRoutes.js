
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  create,
  getAll,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} = require("../controllers/notificationController");

const router = express.Router();

// Protect all notification routes
router.use(protect);

// CREATE A NOTIFICATION
router.post("/", create);

// GET ALL NOTIFICATIONS FOR THE LOGGED-IN USER
router.get("/", getAll);

// GET UNREAD NOTIFICATIONS COUNT
router.get("/unread-count", getUnreadCount);

// MARK ALL NOTIFICATIONS AS READ
router.patch("/read-all", markAllAsRead);

// MARK A NOTIFICATION AS READ
router.patch("/:id/read", markAsRead);

module.exports = router;
