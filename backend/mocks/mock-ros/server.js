const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3011;

app.use(cors());
app.use(express.json());

// Mock ROS data storage
let deliveryPoints = [];
let routes = {};
let vehicles = [
  { id: 'VH001', type: 'motorcycle', capacity: 10, currentLocation: { lat: 6.9271, lng: 79.8612 } },
  { id: 'VH002', type: 'van', capacity: 50, currentLocation: { lat: 6.9319, lng: 79.8478 } },
  { id: 'VH003', type: 'truck', capacity: 100, currentLocation: { lat: 6.9147, lng: 79.8730 } }
];

// Add delivery point
app.post('/api/delivery-points', (req, res) => {
  console.log('ROS REST: Received delivery point:', req.body);
  
  const deliveryPoint = {
    id: `DP-${Date.now()}`,
    ...req.body,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  
  deliveryPoints.push(deliveryPoint);
  
  // Simulate processing delay
  setTimeout(() => {
    res.json({
      success: true,
      deliveryPointId: deliveryPoint.id,
      estimatedOptimization: '15-30 minutes',
      message: 'Delivery point added successfully'
    });
  }, 500);
});

// Get delivery points
app.get('/api/delivery-points', (req, res) => {
  res.json({
    deliveryPoints,
    total: deliveryPoints.length
  });
});

// Optimize route
app.get('/api/routes/optimize', (req, res) => {
  const { vehicleId, date } = req.query;
  
  console.log(`ROS REST: Route optimization requested for vehicle ${vehicleId} on ${date}`);
  
  // Mock route optimization
  const optimizedRoute = {
    vehicleId,
    date,
    routeId: `ROUTE-${Date.now()}`,
    totalDistance: Math.floor(Math.random() * 100) + 20,
    estimatedDuration: Math.floor(Math.random() * 240) + 60, // minutes
    stops: deliveryPoints.slice(0, 5).map((dp, index) => ({
      sequence: index + 1,
      deliveryPointId: dp.id,
      orderId: dp.orderId,
      address: dp.address,
      estimatedArrival: new Date(Date.now() + (index + 1) * 30 * 60000).toISOString(),
      timeWindow: dp.timeWindow
    })),
    optimizedAt: new Date().toISOString()
  };
  
  routes[optimizedRoute.routeId] = optimizedRoute;
  
  setTimeout(() => {
    res.json({
      success: true,
      route: optimizedRoute,
      message: 'Route optimized successfully'
    });
  }, 2000); // Simulate processing time
});

// Get route by ID
app.get('/api/routes/:routeId', (req, res) => {
  const { routeId } = req.params;
  const route = routes[routeId];
  
  if (!route) {
    return res.status(404).json({ error: 'Route not found' });
  }
  
  res.json(route);
});

// Get vehicles
app.get('/api/vehicles', (req, res) => {
  res.json({
    vehicles,
    total: vehicles.length
  });
});

// Update vehicle location
app.patch('/api/vehicles/:vehicleId/location', (req, res) => {
  const { vehicleId } = req.params;
  const { lat, lng } = req.body;
  
  const vehicle = vehicles.find(v => v.id === vehicleId);
  if (!vehicle) {
    return res.status(404).json({ error: 'Vehicle not found' });
  }
  
  vehicle.currentLocation = { lat, lng };
  vehicle.lastUpdated = new Date().toISOString();
  
  res.json({
    success: true,
    vehicle,
    message: 'Vehicle location updated'
  });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'mock-ros' });
});

app.listen(PORT, () => {
  console.log(`Mock ROS REST Service running on port ${PORT}`);
  console.log(`API available at: http://localhost:${PORT}/api`);
});
