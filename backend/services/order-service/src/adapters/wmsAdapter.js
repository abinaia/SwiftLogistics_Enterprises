const net = require('net');

class WMSAdapter {
  constructor() {
    this.wmsHost = process.env.WMS_HOST || 'localhost';
    this.wmsPort = process.env.WMS_PORT || 3012;
  }

  async addPackage(order) {
    return new Promise((resolve, reject) => {
      const client = new net.Socket();
      let responseData = '';

      // Prepare TCP message
      const message = JSON.stringify({
        action: 'ADD_PACKAGE',
        data: {
          orderId: order.id,
          clientId: order.client_id,
          packages: this.extractPackageInfo(order),
          priority: order.priority,
          timestamp: new Date().toISOString()
        }
      });

      client.connect(this.wmsPort, this.wmsHost, () => {
        console.log('Connected to WMS');
        client.write(message + '\n');
      });

      client.on('data', (data) => {
        responseData += data.toString();
        
        // Check if we received complete response (assuming newline delimiter)
        if (responseData.includes('\n')) {
          try {
            const response = JSON.parse(responseData.trim());
            client.destroy();
            
            if (response.status === 'success') {
              resolve(response);
            } else {
              reject(new Error(response.message || 'WMS operation failed'));
            }
          } catch (parseError) {
            client.destroy();
            reject(new Error('Invalid WMS response format'));
          }
        }
      });

      client.on('error', (error) => {
        console.error('WMS Connection Error:', error);
        reject(new Error(`WMS integration failed: ${error.message}`));
      });

      client.on('close', () => {
        console.log('WMS connection closed');
      });

      // Set timeout
      client.setTimeout(5000, () => {
        client.destroy();
        reject(new Error('WMS connection timeout'));
      });
    });
  }

  async getPackageStatus(orderId) {
    return new Promise((resolve, reject) => {
      const client = new net.Socket();
      let responseData = '';

      const message = JSON.stringify({
        action: 'GET_PACKAGE_STATUS',
        data: { orderId }
      });

      client.connect(this.wmsPort, this.wmsHost, () => {
        client.write(message + '\n');
      });

      client.on('data', (data) => {
        responseData += data.toString();
        
        if (responseData.includes('\n')) {
          try {
            const response = JSON.parse(responseData.trim());
            client.destroy();
            
            if (response.status === 'success') {
              resolve(response.data);
            } else {
              reject(new Error(response.message || 'WMS query failed'));
            }
          } catch (parseError) {
            client.destroy();
            reject(new Error('Invalid WMS response format'));
          }
        }
      });

      client.on('error', (error) => {
        reject(new Error(`WMS status check failed: ${error.message}`));
      });

      client.setTimeout(5000, () => {
        client.destroy();
        reject(new Error('WMS status check timeout'));
      });
    });
  }

  extractPackageInfo(order) {
    // Extract package information from order
    return {
      totalWeight: this.calculateTotalWeight(order),
      totalVolume: this.calculateTotalVolume(order),
      fragile: this.checkFragileItems(order),
      specialHandling: order.special_instructions || null
    };
  }

  calculateTotalWeight(order) {
    // Placeholder calculation
    return order.items?.reduce((total, item) => total + (item.weight || 1), 0) || 1;
  }

  calculateTotalVolume(order) {
    // Placeholder calculation
    return order.items?.reduce((total, item) => {
      const dimensions = item.dimensions || { length: 10, width: 10, height: 10 };
      return total + (dimensions.length * dimensions.width * dimensions.height);
    }, 0) || 1000;
  }

  checkFragileItems(order) {
    // Check if any items are marked as fragile
    return order.items?.some(item => item.fragile) || false;
  }
}

const wmsAdapter = new WMSAdapter();
module.exports = { wmsAdapter };
