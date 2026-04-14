const express = require('express');
const router = express.Router();
const Score = require('../models/Score');
const protect = require('../middleware/auth');

// GET: Fetch the leaderboard for a specific workspace
router.get('/workspace/:workspaceId', protect, async (req, res) => {
  try {
    const { workspaceId } = req.params;

    // Find all scores for this workspace, populate the user's name, and sort by highest Activity Score
    const leaderboard = await Score.find({ workspaceId })
      .populate('userId', 'name email') // Grabs the user's name from the User collection
      .sort({ activityScore: -1 }); // -1 means descending order (highest first)

    res.status(200).json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;