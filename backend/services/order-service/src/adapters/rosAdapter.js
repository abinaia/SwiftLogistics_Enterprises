const axios = require('axios');

class ROSAdapter {
  constructor() {
    this.rosUrl = process.env.ROS_API_URL || 'http://localhost:3011/api';
  }

  async addDeliveryPoint(order) {
    try {
      const deliveryPoint = {
        orderId: order.id,
        address: JSON.parse(order.delivery_address),
        priority: order.priority,
        timeWindow: this.calculateTimeWindow(order.priority),
        vehicleType: this.determineVehicleType(order)
      };

      const response = await axios.post(`${this.rosUrl}/delivery-points`, deliveryPoint, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.ROS_API_KEY || 'mock-api-key'}`
        },
        timeout: 5000
      });

      console.log('ROS Response:', response.data);
      return response.data;
    } catch (error) {
      console.error('ROS Adapter Error:', error.message);
      throw new Error(`ROS integration failed: ${error.message}`);
    }
  }

  async getOptimizedRoute(vehicleId, date) {
    try {
      const response = await axios.get(`${this.rosUrl}/routes/optimize`, {
        params: { vehicleId, date },
        headers: {
          'Authorization': `Bearer ${process.env.ROS_API_KEY || 'mock-api-key'}`
        },
        timeout: 10000
      });

      return response.data;
    } catch (error) {
      console.error('ROS Get Route Error:', error.message);
      throw new Error(`ROS route optimization failed: ${error.message}`);
    }
  }

  calculateTimeWindow(priority) {
    const now = new Date();
    const startTime = new Date(now);
    let endTime = new Date(now);

    switch (priority) {
      case 'urgent':
        endTime.setHours(now.getHours() + 4); // 4 hour window
        break;
      case 'high':
        endTime.setHours(now.getHours() + 8); // 8 hour window
        break;
      default:
        endTime.setDate(now.getDate() + 1); // next day
    }

    return {
      start: startTime.toISOString(),
      end: endTime.toISOString()
    };
  }

  determineVehicleType(order) {
    // Simple logic to determine vehicle type based on order
    const itemCount = order.items?.length || 1;
    
    if (itemCount > 10) return 'truck';
    if (itemCount > 5) return 'van';
    return 'motorcycle';
  }
}

const rosAdapter = new ROSAdapter();
module.exports = { rosAdapter };
