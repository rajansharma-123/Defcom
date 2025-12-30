const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // Change this to your mobile app URL in production
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/defcom')
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('❌ MongoDB Connection Error:', err));

// Routes
app.get('/', (req, res) => {
  // Check if request wants HTML (browser) or JSON (API)
  const acceptsHtml = req.accepts('html');
  
  if (acceptsHtml) {
    // Send HTML response for browser
    res.send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>DefCom Backend API</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background: #f5f5f5;
          }
          .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          h1 {
            color: #2c3e50;
            border-bottom: 3px solid #3498db;
            padding-bottom: 10px;
          }
          .status {
            background: #27ae60;
            color: white;
            padding: 10px 20px;
            border-radius: 5px;
            display: inline-block;
            margin: 10px 0;
          }
          .info {
            margin: 20px 0;
            padding: 15px;
            background: #ecf0f1;
            border-left: 4px solid #3498db;
          }
          .endpoint {
            margin: 10px 0;
            padding: 10px;
            background: #fff;
            border: 1px solid #ddd;
            border-radius: 5px;
          }
          code {
            background: #2c3e50;
            color: #ecf0f1;
            padding: 2px 6px;
            border-radius: 3px;
            font-family: 'Courier New', monospace;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🚀 DefCom Backend API</h1>
          <div class="status">✅ Server Running</div>
          
          <div class="info">
            <strong>Status:</strong> Running<br>
            <strong>Version:</strong> 1.0.0<br>
            <strong>Environment:</strong> ${process.env.NODE_ENV || 'development'}<br>
            <strong>Port:</strong> ${process.env.PORT || 5000}
          </div>

          <h2>📡 Available Endpoints:</h2>
          
          <div class="endpoint">
            <strong>POST</strong> <code>/api/auth/register</code><br>
            Register a new user
          </div>
          
          <div class="endpoint">
            <strong>POST</strong> <code>/api/auth/login</code><br>
            Login user
          </div>
          
          <div class="endpoint">
            <strong>GET</strong> <code>/api/auth/me</code><br>
            Get current user (requires authentication)
          </div>
          
          <div class="endpoint">
            <strong>GET</strong> <code>/api/users</code><br>
            Get all users (admin only)
          </div>
          
          <div class="endpoint">
            <strong>GET</strong> <code>/api/groups</code><br>
            Get all groups
          </div>
          
          <div class="endpoint">
            <strong>GET</strong> <code>/api/messages</code><br>
            Get messages
          </div>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #7f8c8d;">
            <small>Use Postman, Thunder Client, or curl to test API endpoints</small>
          </div>
        </div>
      </body>
      </html>
    `);
  } else {
    // Send JSON response for API calls
    res.json({ 
      message: 'DefCom Backend API', 
      status: 'running',
      version: '1.0.0'
    });
  }
});

// API Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/groups', require('./routes/groups'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/hq', require('./routes/hq'));

// Socket.io Connection
const Message = require('./models/Message');
const Group = require('./models/Group');

io.on('connection', (socket) => {
  console.log('🔌 New client connected:', socket.id);

  // Join a group room
  socket.on('join-group', async (groupId) => {
    try {
      socket.join(groupId);
      console.log(`User ${socket.id} joined group: ${groupId}`);
      
      // Notify others in the group
      socket.to(groupId).emit('user-joined', {
        groupId,
        message: 'A user joined the group'
      });
    } catch (error) {
      console.error('Join group error:', error);
    }
  });

  // Leave a group room
  socket.on('leave-group', (groupId) => {
    socket.leave(groupId);
    console.log(`User ${socket.id} left group: ${groupId}`);
  });

  // Handle sending messages
  socket.on('send-message', async (data) => {
    try {
      const { groupId, text, senderId, messageType = 'text', mediaUrl } = data;

      // Verify user is member of group
      const group = await Group.findById(groupId);
      if (!group) {
        socket.emit('error', { message: 'Group not found' });
        return;
      }

      // Create and save message
      const message = new Message({
        sender: senderId,
        group: groupId,
        text,
        messageType,
        mediaUrl: mediaUrl || null,
        isEncrypted: true
      });

      await message.save();
      await message.populate('sender', 'name phone profilePicture');

      // Broadcast to all users in the group
      io.to(groupId).emit('receive-message', {
        _id: message._id,
        sender: message.sender,
        group: message.group,
        text: message.text,
        messageType: message.messageType,
        mediaUrl: message.mediaUrl,
        createdAt: message.createdAt
      });

      // Update group's updatedAt
      group.updatedAt = new Date();
      await group.save();

      console.log(`Message sent in group ${groupId} by user ${senderId}`);
    } catch (error) {
      console.error('Send message error:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    socket.to(data.groupId).emit('user-typing', {
      groupId: data.groupId,
      userId: data.userId,
      userName: data.userName
    });
  });

  socket.on('stop-typing', (data) => {
    socket.to(data.groupId).emit('user-stop-typing', {
      groupId: data.groupId,
      userId: data.userId
    });
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 DefCom Backend Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = { app, io };

