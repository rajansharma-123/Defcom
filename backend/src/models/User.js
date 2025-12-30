const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  serviceNumber: {
    type: String,
    sparse: true, // Allows null values but enforces uniqueness when present
    trim: true
  },
  role: {
    type: String,
    enum: ['member', 'admin', 'hq_admin'],
    default: 'member'
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'suspended'],
    default: 'pending'
  },
  profilePicture: {
    type: String,
    default: null
  },
  familyMembers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastLogin: {
    type: Date
  },
  isOnline: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model('User', userSchema);

