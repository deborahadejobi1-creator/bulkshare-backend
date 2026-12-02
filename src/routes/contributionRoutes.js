
const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
  createContribution,
  getGroupContributions,
  getUserContributions,
  updateContribution,
} = require("../controllers/contributionController");

const router = express.Router();

// Require authentication for all contribution routes.
router.use(protect);

// CREATE A CONTRIBUTION
router.post("/", createContribution);

// GET ALL CONTRIBUTIONS FOR A GROUP
router.get("/group/:groupId", getGroupContributions);

// GET ALL CONTRIBUTIONS FOR A USER
router.get("/user/:userId", getUserContributions);

// UPDATE A CONTRIBUTION
router.put("/:id", updateContribution);

module.exports = router;
