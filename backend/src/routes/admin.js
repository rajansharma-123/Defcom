const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Simple admin page (for development/testing)
// In production, this should be a proper admin dashboard with authentication

// @route   GET /api/admin
// @desc    Simple admin page to approve users
// @access  Public (for development only - add auth in production)
router.get('/', async (req, res) => {
  try {
    const pendingUsers = await User.find({ status: 'pending' }).select('-password').sort({ createdAt: -1 });
    const allUsers = await User.find().select('-password').sort({ createdAt: -1 });

    // Return HTML page
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>DefCom Admin - User Approval</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background: #f5f5f5;
          }
          h1 {
            color: #075E54;
            text-align: center;
          }
          .section {
            background: white;
            padding: 20px;
            margin: 20px 0;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .user-card {
            border: 1px solid #ddd;
            padding: 15px;
            margin: 10px 0;
            border-radius: 5px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .user-info {
            flex: 1;
          }
          .user-name {
            font-weight: bold;
            font-size: 18px;
            color: #333;
          }
          .user-details {
            color: #666;
            margin-top: 5px;
          }
          .status {
            padding: 5px 10px;
            border-radius: 3px;
            font-size: 12px;
            font-weight: bold;
          }
          .status-pending {
            background: #fff3cd;
            color: #856404;
          }
          .status-approved {
            background: #d4edda;
            color: #155724;
          }
          .status-suspended {
            background: #f8d7da;
            color: #721c24;
          }
          button {
            padding: 8px 16px;
            margin: 0 5px;
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 14px;
          }
          .btn-approve {
            background: #28a745;
            color: white;
          }
          .btn-approve:hover {
            background: #218838;
          }
          .btn-suspend {
            background: #dc3545;
            color: white;
          }
          .btn-suspend:hover {
            background: #c82333;
          }
          .refresh-btn {
            background: #007bff;
            color: white;
            padding: 10px 20px;
            margin-bottom: 20px;
          }
        </style>
      </head>
      <body>
        <h1>🔐 DefCom Admin Panel</h1>
        
        <div class="section">
          <button class="refresh-btn" onclick="location.reload()">🔄 Refresh</button>
          <h2>Pending Users (${pendingUsers.length})</h2>
          ${pendingUsers.length === 0 ? '<p>No pending users</p>' : ''}
          ${pendingUsers.map(user => `
            <div class="user-card">
              <div class="user-info">
                <div class="user-name">${user.name}</div>
                <div class="user-details">
                  Phone: ${user.phone} | 
                  Service Number: ${user.serviceNumber || 'N/A'} | 
                  Registered: ${new Date(user.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <span class="status status-pending">PENDING</span>
                <button class="btn-approve" onclick="approveUser('${user._id}')">✅ Approve</button>
                <button class="btn-suspend" onclick="suspendUser('${user._id}')">❌ Suspend</button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="section">
          <h2>All Users (${allUsers.length})</h2>
          ${allUsers.map(user => `
            <div class="user-card">
              <div class="user-info">
                <div class="user-name">${user.name}</div>
                <div class="user-details">
                  Phone: ${user.phone} | 
                  Role: ${user.role} | 
                  Registered: ${new Date(user.createdAt).toLocaleString()}
                </div>
              </div>
              <div>
                <span class="status status-${user.status}">${user.status.toUpperCase()}</span>
                ${user.status === 'pending' ? `
                  <button class="btn-approve" onclick="approveUser('${user._id}')">✅ Approve</button>
                  <button class="btn-suspend" onclick="suspendUser('${user._id}')">❌ Suspend</button>
                ` : ''}
                ${user.status === 'approved' ? `
                  <button class="btn-suspend" onclick="suspendUser('${user._id}')">❌ Suspend</button>
                ` : ''}
              </div>
            </div>
          `).join('')}
        </div>

        <script>
          async function approveUser(userId) {
            if (!confirm('Are you sure you want to approve this user?')) return;
            
            try {
              const response = await fetch(\`/api/admin/approve/\${userId}\`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                }
              });
              
              const data = await response.json();
              if (data.success) {
                alert('User approved successfully!');
                location.reload();
              } else {
                alert('Error: ' + data.message);
              }
            } catch (error) {
              alert('Error approving user: ' + error.message);
            }
          }

          async function suspendUser(userId) {
            if (!confirm('Are you sure you want to suspend this user?')) return;
            
            try {
              const response = await fetch(\`/api/admin/suspend/\${userId}\`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                }
              });
              
              const data = await response.json();
              if (data.success) {
                alert('User suspended successfully!');
                location.reload();
              } else {
                alert('Error: ' + data.message);
              }
            } catch (error) {
              alert('Error suspending user: ' + error.message);
            }
          }
        </script>
      </body>
      </html>
    `);
  } catch (error) {
    res.status(500).send('Error loading admin page: ' + error.message);
  }
});

// @route   PUT /api/admin/approve/:id
// @desc    Approve a user (No auth required for development)
// @access  Public (for development only)
router.put('/approve/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    user.status = 'approved';
    await user.save();

    res.json({
      success: true,
      message: 'User approved successfully',
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + error.message 
    });
  }
});

// @route   PUT /api/admin/suspend/:id
// @desc    Suspend a user (No auth required for development)
// @access  Public (for development only)
router.put('/suspend/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    user.status = 'suspended';
    await user.save();

    res.json({
      success: true,
      message: 'User suspended successfully',
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        status: user.status
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error: ' + error.message 
    });
  }
});

module.exports = router;

