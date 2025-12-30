const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const Group = require('../models/Group');

// @route   POST /api/messages
// @desc    Send a message
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { groupId, text, messageType = 'text', mediaUrl } = req.body;

    if (!groupId || !text) {
      return res.status(400).json({
        success: false,
        message: 'Group ID and message text are required'
      });
    }

    // Check if user is member of the group
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    const isMember = group.members.some(
      member => member.user.toString() === req.user.userId.toString()
    );

    if (!isMember && group.admin.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group'
      });
    }

    // Create message
    const message = new Message({
      sender: req.user.userId,
      group: groupId,
      text,
      messageType,
      mediaUrl: mediaUrl || null,
      isEncrypted: true
    });

    await message.save();

    // Populate sender info
    await message.populate('sender', 'name phone profilePicture');

    res.json({
      success: true,
      message: 'Message sent successfully',
      data: message
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/messages/:groupId
// @desc    Get messages for a group
// @access  Private
router.get('/:groupId', auth, async (req, res) => {
  try {
    const { groupId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Check if user is member of the group
    const group = await Group.findById(groupId);
    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    const isMember = group.members.some(
      member => member.user.toString() === req.user.userId.toString()
    );

    if (!isMember && group.admin.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group'
      });
    }

    // Get messages
    const messages = await Message.find({ group: groupId })
      .populate('sender', 'name phone profilePicture')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Message.countDocuments({ group: groupId });

    res.json({
      success: true,
      messages: messages.reverse(), // Reverse to show oldest first
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

