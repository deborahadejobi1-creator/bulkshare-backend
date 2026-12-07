
const express = require("express");

// Import authentication middleware
const protect = require("../middleware/authMiddleware");

// Import group controllers
const {
  createGroup,
  getAllGroups,
  getGroupById,
  joinGroup,
} = require("../controllers/groupController");

// Import group validator
const validateGroup = require("../validators/groupValidator");

const router = express.Router();

// CREATE A NEW PURCHASE GROUP (login required)
router.post("/", protect, validateGroup, createGroup);

const {
  getGroupProgress,
} = require("../controllers/groupProgressController");
router.get("/:id/progress", protect, getGroupProgress);

// GET ALL PURCHASE GROUPS
router.get("/", getAllGroups);

// JOIN AN EXISTING PURCHASE GROUP (login required)
router.post("/:id/join", protect, joinGroup);

// GET ONE PURCHASE GROUP BY ID
router.get("/:id", getGroupById);

module.exports = router;
