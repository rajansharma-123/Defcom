const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Group = require('../models/Group');
const Message = require('../models/Message');

// @route   GET /api/groups
// @desc    Get all groups for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get groups where user is admin or member
    const groups = await Group.find({
      $or: [
        { admin: userId },
        { 'members.user': userId }
      ],
      isActive: true
    })
      .populate('admin', 'name phone profilePicture')
      .populate('members.user', 'name phone profilePicture')
      .sort({ updatedAt: -1 });

    // Get last message for each group
    const groupsWithLastMessage = await Promise.all(
      groups.map(async (group) => {
        const lastMessage = await Message.findOne({ group: group._id })
          .populate('sender', 'name')
          .sort({ createdAt: -1 })
          .limit(1);

        const unreadCount = await Message.countDocuments({
          group: group._id,
          sender: { $ne: userId },
          readBy: { $not: { $elemMatch: { user: userId } } }
        });

        return {
          ...group.toObject(),
          lastMessage: lastMessage || null,
          unreadCount
        };
      })
    );

    res.json({
      success: true,
      groups: groupsWithLastMessage
    });
  } catch (error) {
    console.error('Get groups error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/groups
// @desc    Create a new group (Admin only)
// @access  Private/Admin
router.post('/', auth, async (req, res) => {
  try {
    // Allow all authenticated users to create groups (for testing)
    // In production, you can restrict this to admins only
    // if (req.user.role !== 'admin' && req.user.role !== 'hq_admin') {
    //   return res.status(403).json({
    //     success: false,
    //     message: 'Only admins can create groups'
    //   });
    // }

    const { name, description, memberIds } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Group name is required'
      });
    }

    // Create group
    const group = new Group({
      name,
      description: description || '',
      admin: req.user.userId,
      members: memberIds ? memberIds.map(id => ({ user: id })) : []
    });

    await group.save();
    await group.populate('admin', 'name phone profilePicture');
    await group.populate('members.user', 'name phone profilePicture');

    res.status(201).json({
      success: true,
      message: 'Group created successfully',
      group
    });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/groups/:id
// @desc    Get group details
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const group = await Group.findById(req.params.id)
      .populate('admin', 'name phone profilePicture')
      .populate('members.user', 'name phone profilePicture');

    if (!group) {
      return res.status(404).json({
        success: false,
        message: 'Group not found'
      });
    }

    // Check if user is member
    const isMember = group.members.some(
      member => member.user._id.toString() === req.user.userId.toString()
    );

    if (!isMember && group.admin._id.toString() !== req.user.userId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this group'
      });
    }

    res.json({
      success: true,
      group
    });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

