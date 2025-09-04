const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const trackingRoutes = require('./routes/trackingRoutes');
const { connectDB } = require('./database/connection');
const { subscribeToEvents } = require('./kafka/consumer');
const eventBus = require('./eventBus');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());

// Make io available to routes
app.locals.io = io;

// Routes
app.use('/api/tracking', trackingRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', service: 'tracking-service' });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-order', (orderId) => {
    socket.join(`order-${orderId}`);
    console.log(`Client ${socket.id} joined room: order-${orderId}`);
  });

  socket.on('leave-order', (orderId) => {
    socket.leave(`order-${orderId}`);
    console.log(`Client ${socket.id} left room: order-${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Subscribe to Kafka events
const handleEvent = async (topic, event) => {
  console.log(`Received event from topic ${topic}:`, event);
  
  if (event.type === 'ORDER_STATUS_UPDATED') {
    // Emit real-time update to connected clients
    io.to(`order-${event.data.orderId}`).emit('order-update', {
      orderId: event.data.orderId,
      status: event.data.status,
      timestamp: event.timestamp
    });
  }
};

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();
    console.log('Database connected successfully');
    
    // Subscribe to events
    try {
      await subscribeToEvents(['order-events', 'tracking-events'], handleEvent);
    } catch (kafkaError) {
      console.log('Kafka not available, using in-memory event bus');
      eventBus.on('ORDER_STATUS_UPDATED', (data) => handleEvent('order-events', { type: 'ORDER_STATUS_UPDATED', data }));
    }
    
    server.listen(PORT, () => {
      console.log(`Tracking Service running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
