const soap = require('soap');

class CMSAdapter {
  constructor() {
    this.cmsUrl = process.env.CMS_SOAP_URL || 'http://localhost:3010/cms/soap';
  }

  async submitOrder(order) {
    try {
      // Create SOAP client
      const client = await soap.createClientAsync(this.cmsUrl + '?wsdl');
      
      // Prepare SOAP request
      const soapRequest = {
        order: {
          id: order.id,
          clientId: order.client_id,
          deliveryAddress: order.delivery_address,
          priority: order.priority,
          specialInstructions: order.special_instructions
        }
      };

      // Call SOAP service
      const result = await client.submitOrderAsync(soapRequest);
      
      console.log('CMS SOAP Response:', result);
      return result;
    } catch (error) {
      console.error('CMS Adapter Error:', error);
      throw new Error(`CMS integration failed: ${error.message}`);
    }
  }

  async getOrderStatus(orderId) {
    try {
      const client = await soap.createClientAsync(this.cmsUrl + '?wsdl');
      const result = await client.getOrderStatusAsync({ orderId });
      return result;
    } catch (error) {
      console.error('CMS Get Status Error:', error);
      throw new Error(`CMS status check failed: ${error.message}`);
    }
  }
}

const cmsAdapter = new CMSAdapter();
module.exports = { cmsAdapter };
