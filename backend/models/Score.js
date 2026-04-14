const mongoose = require('mongoose');

const ScoreSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  consistencyScore: { type: Number, default: 0 },
  activityScore: { type: Number, default: 0 },
  lastUpdateDate: { type: Date },
  currentStreak: { type: Number, default: 0 }
});

module.exports = mongoose.model('Score', ScoreSchema);