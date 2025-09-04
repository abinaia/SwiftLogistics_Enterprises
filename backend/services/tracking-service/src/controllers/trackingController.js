const { pool } = require('../database/connection');
const { publishEvent } = require('../kafka/producer');
const eventBus = require('../eventBus');

const trackOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Get order status from orders table
    const orderResult = await pool.query(
      'SELECT id, status, created_at, updated_at FROM orders WHERE id = $1',
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const order = orderResult.rows[0];

    // Get tracking history
    const trackingResult = await pool.query(
      'SELECT * FROM tracking_events WHERE order_id = $1 ORDER BY created_at DESC',
      [orderId]
    );

    // Get current location if available
    const locationResult = await pool.query(
      'SELECT * FROM order_locations WHERE order_id = $1 ORDER BY created_at DESC LIMIT 1',
      [orderId]
    );

    res.json({
      order,
      currentLocation: locationResult.rows[0] || null,
      trackingHistory: trackingResult.rows,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Track order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateLocation = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { latitude, longitude, address, notes, driverId } = req.body;

    // Insert location update
    const locationResult = await pool.query(
      `INSERT INTO order_locations (order_id, latitude, longitude, address, notes, driver_id) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [orderId, latitude, longitude, address, notes, driverId]
    );

    const location = locationResult.rows[0];

    // Insert tracking event
    await pool.query(
      `INSERT INTO tracking_events (order_id, event_type, description, location_id) 
       VALUES ($1, $2, $3, $4)`,
      [orderId, 'LOCATION_UPDATE', `Location updated: ${address}`, location.id]
    );

    // Publish location update event
    const locationEvent = {
      type: 'LOCATION_UPDATED',
      data: {
        orderId,
        location: {
          latitude,
          longitude,
          address,
          notes
        },
        driverId
      },
      timestamp: new Date().toISOString()
    };

    try {
      await publishEvent('tracking-events', locationEvent);
    } catch (kafkaError) {
      console.log('Kafka not available, using in-memory event bus');
      eventBus.emit('LOCATION_UPDATED', locationEvent.data);
    }

    // Emit real-time update via WebSocket
    if (req.app.locals.io) {
      req.app.locals.io.to(`order-${orderId}`).emit('location-update', {
        orderId,
        location: location,
        timestamp: location.created_at
      });
    }

    res.json({
      message: 'Location updated successfully',
      location
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getTrackingHistory = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const result = await pool.query(
      `SELECT te.*, ol.latitude, ol.longitude, ol.address 
       FROM tracking_events te
       LEFT JOIN order_locations ol ON te.location_id = ol.id
       WHERE te.order_id = $1 
       ORDER BY te.created_at DESC 
       LIMIT $2 OFFSET $3`,
      [orderId, limit, offset]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Get tracking history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { trackOrder, updateLocation, getTrackingHistory };
