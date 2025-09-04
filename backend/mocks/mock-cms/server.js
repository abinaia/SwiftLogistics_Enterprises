const express = require('express');
const soap = require('soap');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3010;

// Mock CMS service implementation
const cmsService = {
  CMSService: {
    CMSPort: {
      submitOrder: (args, callback) => {
        console.log('CMS SOAP: Received order submission:', args);
        
        // Simulate processing delay
        setTimeout(() => {
          const response = {
            result: {
              success: true,
              orderId: args.order.id,
              cmsOrderId: `CMS-${Date.now()}`,
              status: 'accepted',
              estimatedProcessingTime: '2-4 hours'
            }
          };
          
          console.log('CMS SOAP: Sending response:', response);
          callback(null, response);
        }, 1000);
      },
      
      getOrderStatus: (args, callback) => {
        console.log('CMS SOAP: Status check for order:', args.orderId);
        
        const response = {
          result: {
            orderId: args.orderId,
            status: 'processing',
            lastUpdated: new Date().toISOString(),
            billingStatus: 'pending'
          }
        };
        
        callback(null, response);
      }
    }
  }
};

// WSDL definition
const wsdl = `
<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://schemas.xmlsoap.org/wsdl/"
             xmlns:soap="http://schemas.xmlsoap.org/wsdl/soap/"
             xmlns:tns="http://cms.swiftlogistics.com/"
             targetNamespace="http://cms.swiftlogistics.com/">

  <types>
    <schema xmlns="http://www.w3.org/2001/XMLSchema" targetNamespace="http://cms.swiftlogistics.com/">
      <element name="submitOrderRequest">
        <complexType>
          <sequence>
            <element name="order" type="tns:Order"/>
          </sequence>
        </complexType>
      </element>
      
      <element name="submitOrderResponse">
        <complexType>
          <sequence>
            <element name="result" type="tns:OrderResult"/>
          </sequence>
        </complexType>
      </element>
      
      <complexType name="Order">
        <sequence>
          <element name="id" type="string"/>
          <element name="clientId" type="string"/>
          <element name="deliveryAddress" type="string"/>
          <element name="priority" type="string"/>
          <element name="specialInstructions" type="string"/>
        </sequence>
      </complexType>
      
      <complexType name="OrderResult">
        <sequence>
          <element name="success" type="boolean"/>
          <element name="orderId" type="string"/>
          <element name="cmsOrderId" type="string"/>
          <element name="status" type="string"/>
          <element name="estimatedProcessingTime" type="string"/>
        </sequence>
      </complexType>
    </schema>
  </types>

  <message name="submitOrderRequest">
    <part name="parameters" element="tns:submitOrderRequest"/>
  </message>
  
  <message name="submitOrderResponse">
    <part name="parameters" element="tns:submitOrderResponse"/>
  </message>

  <portType name="CMSPortType">
    <operation name="submitOrder">
      <input message="tns:submitOrderRequest"/>
      <output message="tns:submitOrderResponse"/>
    </operation>
  </portType>

  <binding name="CMSBinding" type="tns:CMSPortType">
    <soap:binding style="document" transport="http://schemas.xmlsoap.org/soap/http"/>
    <operation name="submitOrder">
      <soap:operation soapAction="submitOrder"/>
      <input><soap:body use="literal"/></input>
      <output><soap:body use="literal"/></output>
    </operation>
  </binding>

  <service name="CMSService">
    <port name="CMSPort" binding="tns:CMSBinding">
      <soap:address location="http://localhost:3010/cms/soap"/>
    </port>
  </service>
</definitions>
`;

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'mock-cms' });
});

// Start SOAP server
const server = app.listen(PORT, () => {
  console.log(`Mock CMS SOAP Service running on port ${PORT}`);
  
  // Create SOAP service
  soap.listen(server, '/cms/soap', cmsService, wsdl, (err, res) => {
    if (err) {
      console.error('SOAP service error:', err);
    } else {
      console.log('SOAP service available at: http://localhost:3010/cms/soap?wsdl');
    }
  });
});
