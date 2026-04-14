const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // Will be hashed later
  role: { type: String, enum: ['User', 'Manager'], default: 'User' },
  workspaces: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Workspace' }]
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);