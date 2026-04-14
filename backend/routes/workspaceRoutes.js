const express = require('express');
const router = express.Router();
const Workspace = require('../models/Workspace');
const User = require('../models/User');
const protect = require('../middleware/auth');

// POST: Create a new workspace
router.post('/create', protect, async (req, res) => {
  try {
    const { name, description } = req.body;
    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const newWorkspace = new Workspace({
      name,
      description,
      manager: req.user.id, // ⬅️ CHANGED from managerId to manager to match your model
      members: [req.user.id], 
      inviteCode,
      pendingRequests: []
    });

    await newWorkspace.save();

    await User.findByIdAndUpdate(req.user.id, {
      $push: { workspaces: newWorkspace._id }
    });

    res.status(201).json({
      message: 'Workspace created successfully!',
      workspace: newWorkspace
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST: Join a workspace using an invite code
router.post('/join', protect, async (req, res) => {
  try {
    const { inviteCode } = req.body;
    const workspace = await Workspace.findOne({ inviteCode });
    
    if (!workspace) return res.status(404).json({ error: 'Invalid invite code' });

    if (workspace.members.includes(req.user.id)) {
      return res.status(400).json({ error: 'You are already a member' });
    }

    // Use .equals() for safety when comparing ObjectIDs
    const alreadyPending = workspace.pendingRequests.some(id => id.equals(req.user.id));
    
    if (!alreadyPending) {
      workspace.pendingRequests.push(req.user.id);
      await workspace.save();
    }

    res.json({ message: 'Request sent to manager for approval', status: 'pending' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET: Get all workspaces for the logged-in user
// GET: Get all workspaces for the logged-in user
router.get('/my-workspaces', protect, async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      $or: [
        { members: req.user.id },
        { manager: req.user.id },
        { pendingRequests: req.user.id } // ⬅️ FIX 1: Send the workspace even if they are only pending!
      ]
    }).populate('pendingRequests', 'name email'); // ⬅️ FIX 2: Get the names of the pending users for the manager!
    
    res.status(200).json(workspaces);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST: Approve a member (Only the manager can do this)
router.post('/approve', protect, async (req, res) => {
  try {
    const { workspaceId, userId, action } = req.body;
    const workspace = await Workspace.findById(workspaceId);

    if (!workspace) return res.status(404).json({ error: 'Workspace not found' });

    // ⬅️ FIX: Check if manager exists AT ALL before calling .equals()
    if (!workspace.manager) {
      return res.status(400).json({ error: 'This workspace has no assigned manager. Please create a new one.' });
    }

    if (!workspace.manager.equals(req.user.id)) {
      return res.status(403).json({ error: 'Only managers can approve requests' });
    }

    workspace.pendingRequests = workspace.pendingRequests.filter(id => id && id.toString() !== userId);

    if (action === 'approve') {
      if (!workspace.members.includes(userId)) {
        workspace.members.push(userId);
      }
    }

    await workspace.save();
    res.json({ message: `User ${action}ed successfully` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;