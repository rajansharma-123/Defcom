const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const auth = require('../middleware/auth');
const HQCredential = require('../models/HQCredential');
const User = require('../models/User');

// Middleware to check if user is HQ admin
const requireHQAdmin = (req, res, next) => {
  if (req.user.role !== 'hq_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. HQ Admin privileges required.'
    });
  }
  next();
};

// @route   POST /api/hq/generate-credentials
// @desc    Generate unique credentials for users (HQ Admin only)
// @access  Private/HQ Admin
router.post('/generate-credentials', auth, requireHQAdmin, async (req, res) => {
  try {
    const { count = 1, expiresInDays = 365 } = req.body;

    if (count < 1 || count > 50) {
      return res.status(400).json({
        success: false,
        message: 'Count must be between 1 and 50'
      });
    }

    const credentials = [];
    const plainPasswords = [];

    for (let i = 0; i < count; i++) {
      // Generate unique ID (format: HQ-YYYY-XXXXX)
      const year = new Date().getFullYear();
      const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
      const uniqueId = `HQ-${year}-${randomPart}`;

      // Generate secure password
      const password = crypto.randomBytes(6).toString('hex').toUpperCase();
      const hashedPassword = await bcrypt.hash(password, 10);

      // Calculate expiry date
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + expiresInDays);

      const credential = new HQCredential({
        uniqueId,
        password: hashedPassword,
        assignedBy: req.user.userId,
        expiresAt
      });

      await credential.save();
      credentials.push(credential);
      plainPasswords.push({ uniqueId, password });
    }

    res.status(201).json({
      success: true,
      message: `${count} credential(s) generated successfully`,
      count,
      credentials: plainPasswords,
      expiresAt: credentials[0].expiresAt
    });
  } catch (error) {
    console.error('Generate credentials error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during credential generation'
    });
  }
});

// @route   GET /api/hq/credentials
// @desc    Get all HQ credentials (HQ Admin only)
// @access  Private/HQ Admin
router.get('/credentials', auth, requireHQAdmin, async (req, res) => {
  try {
    const { status = 'all', page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let filter = {};
    if (status !== 'all') {
      filter.status = status;
    }

    const credentials = await HQCredential.find(filter)
      .populate('assignedTo', 'name phone serviceNumber')
      .populate('assignedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await HQCredential.countDocuments(filter);

    res.json({
      success: true,
      credentials,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get credentials error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/hq/assign-credential
// @desc    Assign credential to a user (HQ Admin only)
// @access  Private/HQ Admin
router.post('/assign-credential', auth, requireHQAdmin, async (req, res) => {
  try {
    const { uniqueId, userId } = req.body;

    if (!uniqueId || !userId) {
      return res.status(400).json({
        success: false,
        message: 'Unique ID and User ID are required'
      });
    }

    // Find credential
    const credential = await HQCredential.findOne({ uniqueId });
    if (!credential) {
      return res.status(404).json({
        success: false,
        message: 'Credential not found'
      });
    }

    if (credential.status !== 'available') {
      return res.status(400).json({
        success: false,
        message: 'Credential is not available for assignment'
      });
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Assign credential
    credential.assignedTo = userId;
    credential.status = 'assigned';
    credential.assignedAt = new Date();
    await credential.save();

    // Update user status to approved and set service number
    user.status = 'approved';
    user.serviceNumber = uniqueId;
    await user.save();

    res.json({
      success: true,
      message: 'Credential assigned successfully',
      credential: {
        uniqueId: credential.uniqueId,
        assignedTo: user.name,
        assignedAt: credential.assignedAt
      }
    });
  } catch (error) {
    console.error('Assign credential error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/hq/revoke-credential
// @desc    Revoke a credential (HQ Admin only)
// @access  Private/HQ Admin
router.post('/revoke-credential', auth, requireHQAdmin, async (req, res) => {
  try {
    const { uniqueId } = req.body;

    if (!uniqueId) {
      return res.status(400).json({
        success: false,
        message: 'Unique ID is required'
      });
    }

    const credential = await HQCredential.findOne({ uniqueId });
    if (!credential) {
      return res.status(404).json({
        success: false,
        message: 'Credential not found'
      });
    }

    if (credential.status === 'revoked') {
      return res.status(400).json({
        success: false,
        message: 'Credential is already revoked'
      });
    }

    credential.status = 'revoked';
    credential.revokedAt = new Date();
    await credential.save();

    // Update user status if assigned
    if (credential.assignedTo) {
      await User.findByIdAndUpdate(credential.assignedTo, {
        status: 'suspended'
      });
    }

    res.json({
      success: true,
      message: 'Credential revoked successfully'
    });
  } catch (error) {
    console.error('Revoke credential error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/hq/login-with-credential
// @desc    Login using HQ credential
// @access  Public
router.post('/login-with-credential', async (req, res) => {
  try {
    const { uniqueId, password } = req.body;

    if (!uniqueId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Unique ID and password are required'
      });
    }

    // Find credential
    const credential = await HQCredential.findOne({ uniqueId })
      .populate('assignedTo');

    if (!credential) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if credential is assigned and not revoked
    if (credential.status !== 'assigned' || !credential.assignedTo) {
      return res.status(401).json({
        success: false,
        message: 'Credential not assigned or revoked'
      });
    }

    // Check if expired
    if (credential.expiresAt && new Date() > credential.expiresAt) {
      return res.status(401).json({
        success: false,
        message: 'Credential has expired'
      });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, credential.password);
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate JWT token using the assigned user's info
    const jwt = require('jsonwebtoken');
    const token = jwt.sign(
      { userId: credential.assignedTo._id, role: credential.assignedTo.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    // Update last login
    credential.assignedTo.lastLogin = new Date();
    await credential.assignedTo.save();

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: credential.assignedTo._id,
        name: credential.assignedTo.name,
        phone: credential.assignedTo.phone,
        serviceNumber: credential.uniqueId,
        role: credential.assignedTo.role,
        status: credential.assignedTo.status
      }
    });
  } catch (error) {
    console.error('HQ login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
});

module.exports = router;
