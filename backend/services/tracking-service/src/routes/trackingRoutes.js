const express = require('express');
const { trackOrder, updateLocation, getTrackingHistory } = require('../controllers/trackingController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Tracking routes
router.get('/:orderId', trackOrder);
router.post('/:orderId/location', authenticateToken, updateLocation);
router.get('/:orderId/history', getTrackingHistory);

module.exports = router;
