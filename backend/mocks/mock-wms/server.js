const net = require('net');

const PORT = process.env.PORT || 3012;

// Mock WMS data storage
let packages = {};
let warehouseLocations = [
  { zone: 'A1', capacity: 100, occupied: 45 },
  { zone: 'B2', capacity: 150, occupied: 80 },
  { zone: 'C3', capacity: 200, occupied: 120 }
];

// Create TCP server
const server = net.createServer((socket) => {
  console.log('WMS TCP: Client connected');
  
  socket.on('data', (data) => {
    try {
      const message = JSON.parse(data.toString().trim());
      console.log('WMS TCP: Received message:', message);
      
      handleMessage(socket, message);
    } catch (error) {
      console.error('WMS TCP: Invalid message format:', error);
      sendResponse(socket, {
        status: 'error',
        message: 'Invalid message format'
      });
    }
  });
  
  socket.on('close', () => {
    console.log('WMS TCP: Client disconnected');
  });
  
  socket.on('error', (error) => {
    console.error('WMS TCP: Socket error:', error);
  });
});

function handleMessage(socket, message) {
  const { action, data } = message;
  
  switch (action) {
    case 'ADD_PACKAGE':
      handleAddPackage(socket, data);
      break;
      
    case 'GET_PACKAGE_STATUS':
      handleGetPackageStatus(socket, data);
      break;
      
    case 'UPDATE_PACKAGE_STATUS':
      handleUpdatePackageStatus(socket, data);
      break;
      
    case 'GET_WAREHOUSE_STATUS':
      handleGetWarehouseStatus(socket);
      break;
      
    default:
      sendResponse(socket, {
        status: 'error',
        message: `Unknown action: ${action}`
      });
  }
}

function handleAddPackage(socket, data) {
  const { orderId, clientId, packages: packageInfo, priority } = data;
  
  // Simulate package processing
  const packageId = `PKG-${Date.now()}`;
  const assignedZone = getAvailableZone();
  
  packages[orderId] = {
    packageId,
    orderId,
    clientId,
    zone: assignedZone,
    status: 'received',
    packageInfo,
    priority,
    receivedAt: new Date().toISOString(),
    estimatedPreparation: getEstimatedPreparation(priority)
  };
  
  // Update zone capacity
  const zone = warehouseLocations.find(z => z.zone === assignedZone);
  if (zone) {
    zone.occupied += 1;
  }
  
  setTimeout(() => {
    sendResponse(socket, {
      status: 'success',
      data: {
        packageId,
        orderId,
        zone: assignedZone,
        status: 'received',
        estimatedPreparation: packages[orderId].estimatedPreparation
      },
      message: 'Package added to warehouse successfully'
    });
  }, 1000);
}

function handleGetPackageStatus(socket, data) {
  const { orderId } = data;
  
  const packageData = packages[orderId];
  
  if (!packageData) {
    sendResponse(socket, {
      status: 'error',
      message: 'Package not found'
    });
    return;
  }
  
  sendResponse(socket, {
    status: 'success',
    data: packageData
  });
}

function handleUpdatePackageStatus(socket, data) {
  const { orderId, status, notes } = data;
  
  const packageData = packages[orderId];
  
  if (!packageData) {
    sendResponse(socket, {
      status: 'error',
      message: 'Package not found'
    });
    return;
  }
  
  packageData.status = status;
  packageData.notes = notes;
  packageData.lastUpdated = new Date().toISOString();
  
  if (status === 'dispatched') {
    // Free up warehouse space
    const zone = warehouseLocations.find(z => z.zone === packageData.zone);
    if (zone && zone.occupied > 0) {
      zone.occupied -= 1;
    }
  }
  
  sendResponse(socket, {
    status: 'success',
    data: packageData,
    message: 'Package status updated successfully'
  });
}

function handleGetWarehouseStatus(socket) {
  const totalCapacity = warehouseLocations.reduce((sum, zone) => sum + zone.capacity, 0);
  const totalOccupied = warehouseLocations.reduce((sum, zone) => sum + zone.occupied, 0);
  
  sendResponse(socket, {
    status: 'success',
    data: {
      zones: warehouseLocations,
      summary: {
        totalCapacity,
        totalOccupied,
        availableSpace: totalCapacity - totalOccupied,
        utilizationRate: ((totalOccupied / totalCapacity) * 100).toFixed(2)
      }
    }
  });
}

function getAvailableZone() {
  // Find zone with most available space
  const availableZone = warehouseLocations
    .filter(zone => zone.occupied < zone.capacity)
    .sort((a, b) => (a.capacity - a.occupied) - (b.capacity - b.occupied))[0];
    
  return availableZone ? availableZone.zone : 'OVERFLOW';
}

function getEstimatedPreparation(priority) {
  const baseTime = new Date();
  
  switch (priority) {
    case 'urgent':
      baseTime.setHours(baseTime.getHours() + 1);
      break;
    case 'high':
      baseTime.setHours(baseTime.getHours() + 4);
      break;
    default:
      baseTime.setHours(baseTime.getHours() + 24);
  }
  
  return baseTime.toISOString();
}

function sendResponse(socket, response) {
  socket.write(JSON.stringify(response) + '\n');
}

// Start server
server.listen(PORT, () => {
  console.log(`Mock WMS TCP Service running on port ${PORT}`);
  console.log('Listening for TCP connections...');
});

server.on('error', (error) => {
  console.error('WMS TCP Server error:', error);
});
