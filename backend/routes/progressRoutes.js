const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const ProgressEvent = require('../models/ProgressEvent');
const Score = require('../models/Score'); // ⬅️ NEW: Import the Score model
const protect = require('../middleware/auth');

router.post('/upload', protect, upload.single('proofFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a file to prove your progress.' });
    }

    const { workspaceId, description } = req.body;

    // 1. Save the Progress Event (Your existing code)
    const newEvent = new ProgressEvent({
      userId: req.user.id,
      workspaceId: workspaceId,
      description: description,
      fileUrl: `/${req.file.path.replace(/\\/g, '/')}`,
      fileType: req.file.mimetype
    });
    await newEvent.save();

    // ==========================================
    // 2. THE SCORING ENGINE LOGIC (NEW)
    // ==========================================
    let userScore = await Score.findOne({ userId: req.user.id, workspaceId });
    const NOW = new Date();
    const POINTS_PER_UPLOAD = 10;

    if (!userScore) {
      // First time this user is uploading in this workspace
      userScore = new Score({
        userId: req.user.id,
        workspaceId,
        activityScore: POINTS_PER_UPLOAD,
        consistencyScore: 10, // Base points for starting
        currentStreak: 1,
        lastUpdateDate: NOW
      });
    } else {
      // Calculate time difference in hours between now and last update
      const hoursSinceLastUpdate = Math.abs(NOW - userScore.lastUpdateDate) / (1000 * 60 * 60);

      // Add flat activity points
      userScore.activityScore += POINTS_PER_UPLOAD;

      if (hoursSinceLastUpdate <= 48) {
        // STREAK MAINTAINED! (Uploaded within 48 hours)
        userScore.currentStreak += 1;
        userScore.consistencyScore += (userScore.currentStreak * 5); // Bonus multiplier
      } else {
        // STREAK BROKEN! (Took too long)
        userScore.currentStreak = 1;
        userScore.consistencyScore += 5; // Minimal flat points
      }

      userScore.lastUpdateDate = NOW;
    }

    await userScore.save();
    // ==========================================

    // 3. Return the response, now including the user's updated score!
    res.status(201).json({ 
      message: 'Secure progress successfully logged!', 
      event: newEvent,
      currentScore: userScore // ⬅️ Show the user their new score!
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET: Fetch all progress events for a specific workspace
router.get('/workspace/:workspaceId', protect, async (req, res) => {
  try {
    const events = await ProgressEvent.find({ workspaceId: req.params.workspaceId })
      .populate('userId', 'name')
      .populate('comments.user', 'name')
      .sort({ createdAt: 1 }); // 1 = Oldest to Newest (Chronological)
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// POST: Add a comment to a specific progress event
// POST: Add a comment to a specific progress event
router.post('/:eventId/comment', protect, async (req, res) => {
  try {
    const { text } = req.body;
    const eventId = req.params.eventId;

    if (!text) return res.status(400).json({ error: "Comment text is required" });

    // 1. Find the event
    const event = await ProgressEvent.findById(eventId);
    if (!event) return res.status(404).json({ error: "Event not found" });

    // 2. Add the new comment
    const newComment = {
      user: req.user.id, // ⬅️ FIXED!
      text: text
    };
    event.comments.push(newComment);
    await event.save();

    // 3. Populate the user data so the frontend immediately knows the commenter's name
    const populatedEvent = await ProgressEvent.findById(eventId)
      .populate('userId', 'name')
      .populate('comments.user', 'name'); // Get the names for all comments!

    res.json({ message: "Comment added", event: populatedEvent });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;