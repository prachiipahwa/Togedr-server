const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const cloudinary = require('cloudinary').v2;

// Cloudinary Config
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Models
const User = require('./models/User');
const ChatRoom = require('./models/ChatRoom');

// Routes
const authRoutes = require('./routes/auth');
const activityRoutes = require('./routes/activity');
const swipeRoutes = require('./routes/swipe');
const chatRoutes = require('./routes/chat');
const userRoutes = require('./routes/user');
const tagRoutes = require('./routes/tag');
const uploadRoutes = require('./routes/upload');

// ⭐ NEW — Recommendation Routes
const recommendRoutes = require('./routes/recommend');

const app = express();
const server = http.createServer(app);

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// DB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch(err => console.error("MongoDB connection error:", err));

// Root Route
app.get('/', (req, res) => {
  res.send('Togedr Backend API is running!');
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/swipes', swipeRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/upload', uploadRoutes);

// ⭐ NEW — Smart Recommendation API
app.use('/api/recommend', recommendRoutes);

// Socket.IO Chat Logic
io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  // User joins a room
  socket.on('joinRoom', (roomId) => {
    socket.join(roomId);
    console.log(`User ${socket.id} joined room ${roomId}`);
  });

  // Send Message
  socket.on('sendMessage', async ({ roomId, message, token }) => {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user) return;

      const newMessage = {
        sender: user._id,
        text: message,
        timestamp: new Date(),
      };

      await ChatRoom.findByIdAndUpdate(
        roomId,
        { $push: { messages: newMessage } },
        { new: true }
      );

      const populatedMessage = {
        ...newMessage,
        sender: { _id: user._id, name: user.name, profilePictureUrl: user.profilePictureUrl }
      };

      io.to(roomId).emit('receiveMessage', populatedMessage);

    } catch (error) {
      console.error('Socket message error:', error);
    }
  });

  socket.on('disconnect', () => {
    console.log('❌ User disconnected:', socket.id);
  });
});

// Start Server
server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
