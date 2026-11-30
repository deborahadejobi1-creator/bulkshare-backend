
const express = require("express");

const router = express.Router();

// Import contribution controller functions
const {
  createContribution,
  getGroupContributions,
  getUserContributions,
  updateContribution,
} = require("../controllers/contributionController");

// CREATE A CONTRIBUTION
router.post("/", createContribution);

// GET ALL CONTRIBUTIONS FOR A GROUP
router.get("/group/:groupId", getGroupContributions);

// GET ALL CONTRIBUTIONS FOR A USER
router.get("/user/:userId", getUserContributions);

// UPDATE A CONTRIBUTION
router.put("/:id", updateContribution);

module.exports = router;
