const mongoose = require('mongoose');

const workspaceSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true 
  },
  description: { 
    type: String 
  },
  // ⬅️ CHANGE THIS: Rename 'managerId' to 'manager'
  manager: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  members: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  pendingRequests: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  inviteCode: { 
    type: String, 
    unique: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Workspace', workspaceSchema);