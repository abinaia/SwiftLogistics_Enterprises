import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import io from 'socket.io-client';
import './Tracking.css';

const Tracking = () => {
  const { orderId } = useParams();
  const [trackingData, setTrackingData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    fetchTrackingData();
    setupWebSocket();
    
    return () => {
      if (socket) {
        socket.disconnect();
      }
    };
  }, [orderId]);

  const fetchTrackingData = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_TRACKING_API || 'http://localhost:3003'}/api/tracking/${orderId}`);
      setTrackingData(response.data);
    } catch (error) {
      setError('Failed to fetch tracking data');
      console.error('Fetch tracking error:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupWebSocket = () => {
    const newSocket = io(process.env.REACT_APP_TRACKING_API || 'http://localhost:3003');
    
    newSocket.on('connect', () => {
      console.log('Connected to tracking service');
      newSocket.emit('join-order', orderId);
    });

    newSocket.on('order-update', (data) => {
      console.log('Received order update:', data);
      setTrackingData(prev => ({
        ...prev,
        order: { ...prev.order, status: data.status }
      }));
    });

    newSocket.on('location-update', (data) => {
      console.log('Received location update:', data);
      setTrackingData(prev => ({
        ...prev,
        currentLocation: data.location
      }));
    });

    setSocket(newSocket);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      processing: '📦',
      in_transit: '🚚',
      delivered: '✅',
      failed: '❌',
      cancelled: '🚫'
    };
    return icons[status] || '📋';
  };

  if (loading) return <div className="loading">Loading tracking information...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!trackingData) return <div className="error">No tracking data found</div>;

  const { order, currentLocation, trackingHistory } = trackingData;

  return (
    <div className="tracking-container">
      <div className="tracking-header">
        <Link to="/orders" className="back-button">← Back to Orders</Link>
        <h1>Track Order #{order.id}</h1>
      </div>

      <div className="tracking-content">
        <div className="status-card">
          <div className="status-icon">
            {getStatusIcon(order.status)}
          </div>
          <div className="status-info">
            <h2>Status: {order.status.replace('_', ' ').toUpperCase()}</h2>
            <p>Last updated: {formatDate(order.updated_at)}</p>
          </div>
        </div>

        {currentLocation && (
          <div className="location-card">
            <h3>Current Location</h3>
            <p><strong>Address:</strong> {currentLocation.address}</p>
            <p><strong>Coordinates:</strong> {currentLocation.latitude}, {currentLocation.longitude}</p>
            <p><strong>Updated:</strong> {formatDate(currentLocation.created_at)}</p>
            {currentLocation.notes && (
              <p><strong>Notes:</strong> {currentLocation.notes}</p>
            )}
          </div>
        )}

        <div className="tracking-timeline">
          <h3>Tracking History</h3>
          {trackingHistory && trackingHistory.length > 0 ? (
            <div className="timeline">
              {trackingHistory.map((event, index) => (
                <div key={event.id} className="timeline-item">
                  <div className="timeline-marker"></div>
                  <div className="timeline-content">
                    <h4>{event.event_type.replace('_', ' ')}</h4>
                    <p>{event.description}</p>
                    <small>{formatDate(event.created_at)}</small>
                    {event.address && (
                      <p className="location-info">📍 {event.address}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p>No tracking events yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Tracking;
