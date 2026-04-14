const mongoose = require('mongoose');

const ProgressEventSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  description: { type: String, required: true },
  fileUrl: { type: String, required: true }, // Path to the uploaded image/file
  fileType: { type: String },
  comments: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      text: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ] // e.g., 'image/png', 'application/pdf'
}, { timestamps: true }); // timestamps automatically handle the 'timestamp' requirement

module.exports = mongoose.model('ProgressEvent', ProgressEventSchema);