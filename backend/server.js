const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const path = require('path');
const colors = require('colors');
const rateLimit = require('express-rate-limit');

dotenv.config();

const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');
const { setIO } = require('./controllers/orderController');

// Routes
const authRoutes = require('./routes/auth');
const restaurantRoutes = require('./routes/restaurants');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const uploadRoute = require('./routes/upload');

const app = express();
const server = http.createServer(app);

// Socket.IO setup
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:3000', methods: ['GET', 'POST'] },
});
setIO(io);

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests' });
app.use('/api', limiter);

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/upload', uploadRoute);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString(), env: process.env.NODE_ENV }));

// Serve React in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/build')));
  app.get('*', (req, res) => res.sendFile(path.resolve(__dirname, '../frontend/build/index.html')));
}

// Error handler
app.use(errorHandler);

// Socket.IO events
io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`.cyan);

  socket.on('trackOrder', (orderId) => {
    socket.join(`order-${orderId}`);
    console.log(`📦 Tracking order: ${orderId}`);
  });

  socket.on('joinRestaurant', (restaurantId) => {
    socket.join(`restaurant-${restaurantId}`);
    console.log(`🏪 Joined restaurant room: ${restaurantId}`);
  });

  socket.on('leaveOrder', (orderId) => socket.leave(`order-${orderId}`));
  socket.on('leaveRestaurant', (restaurantId) => socket.leave(`restaurant-${restaurantId}`));

  socket.on('disconnect', () => console.log(`❌ Socket disconnected: ${socket.id}`.red));
});

// Start server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  server.listen(PORT, () => {
    console.log(`\n🚀 FoodRush API running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold);
    console.log(`📡 Socket.IO enabled`.cyan);
    console.log(`🌍 API: http://localhost:${PORT}/api`.white);
    console.log(`\n💡 Run 'npm run seed' to populate the database\n`.gray);
  });
});

module.exports = { app, io };
