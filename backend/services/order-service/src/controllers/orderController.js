const { pool } = require('../database/connection');
const { publishEvent } = require('../kafka/producer');
const { cmsAdapter } = require('../adapters/cmsAdapter');
const { rosAdapter } = require('../adapters/rosAdapter');
const { wmsAdapter } = require('../adapters/wmsAdapter');
const eventBus = require('../eventBus');

const createOrder = async (req, res) => {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    const { 
      clientId, 
      deliveryAddress, 
      items, 
      priority = 'normal',
      specialInstructions 
    } = req.body;

    // Create order in database
    const orderResult = await client.query(
      `INSERT INTO orders (client_id, delivery_address, priority, special_instructions, status) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [clientId, JSON.stringify(deliveryAddress), priority, specialInstructions, 'pending']
    );

    const order = orderResult.rows[0];

    // Create order items
    for (const item of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_name, quantity, weight, dimensions) 
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, item.productName, item.quantity, item.weight, JSON.stringify(item.dimensions)]
      );
    }

    await client.query('COMMIT');

    // Integrate with external systems
    try {
      // 1. Submit to CMS (SOAP)
      await cmsAdapter.submitOrder(order);
      
      // 2. Submit to WMS (TCP)
      await wmsAdapter.addPackage(order);
      
      // 3. Submit to ROS (REST)
      await rosAdapter.addDeliveryPoint(order);

      // Update order status
      await pool.query(
        'UPDATE orders SET status = $1 WHERE id = $2',
        ['processing', order.id]
      );

      // Publish order created event
      const orderEvent = {
        type: 'ORDER_CREATED',
        data: { orderId: order.id, clientId, status: 'processing' },
        timestamp: new Date().toISOString()
      };

      try {
        await publishEvent('order-events', orderEvent);
      } catch (kafkaError) {
        console.log('Kafka not available, using in-memory event bus');
        eventBus.emit('ORDER_CREATED', orderEvent.data);
      }

      res.status(201).json({ 
        message: 'Order created successfully', 
        order: { ...order, status: 'processing' } 
      });

    } catch (integrationError) {
      console.error('External system integration error:', integrationError);
      
      // Mark order as failed but don't delete it
      await pool.query(
        'UPDATE orders SET status = $1, error_message = $2 WHERE id = $3',
        ['failed', integrationError.message, order.id]
      );

      res.status(202).json({ 
        message: 'Order created but external system integration failed', 
        order: { ...order, status: 'failed' },
        error: integrationError.message
      });
    }

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Order creation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  } finally {
    client.release();
  }
};

const getOrders = async (req, res) => {
  try {
    const { clientId, status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT o.*, 
             json_agg(oi.*) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE 1=1
    `;
    const params = [];

    if (clientId) {
      params.push(clientId);
      query += ` AND o.client_id = $${params.length}`;
    }

    if (status) {
      params.push(status);
      query += ` AND o.status = $${params.length}`;
    }

    query += ` GROUP BY o.id ORDER BY o.created_at DESC`;
    
    params.push(limit, offset);
    query += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT o.*, 
             json_agg(oi.*) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      WHERE o.id = $1
      GROUP BY o.id
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const result = await pool.query(
      'UPDATE orders SET status = $1, notes = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [status, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Publish order status updated event
    const statusEvent = {
      type: 'ORDER_STATUS_UPDATED',
      data: { orderId: id, status, notes },
      timestamp: new Date().toISOString()
    };

    try {
      await publishEvent('order-events', statusEvent);
    } catch (kafkaError) {
      console.log('Kafka not available, using in-memory event bus');
      eventBus.emit('ORDER_STATUS_UPDATED', statusEvent.data);
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { createOrder, getOrders, getOrderById, updateOrderStatus };
