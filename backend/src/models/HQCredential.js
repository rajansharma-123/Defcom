const mongoose = require('mongoose');

const hqCredentialSchema = new mongoose.Schema({
  uniqueId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 8
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['available', 'assigned', 'revoked'],
    default: 'available'
  },
  assignedAt: {
    type: Date,
    default: null
  },
  revokedAt: {
    type: Date,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    default: null
  }
});

// Index for faster queries
hqCredentialSchema.index({ uniqueId: 1 });
hqCredentialSchema.index({ status: 1 });
hqCredentialSchema.index({ assignedTo: 1 });

module.exports = mongoose.model('HQCredential', hqCredentialSchema);
