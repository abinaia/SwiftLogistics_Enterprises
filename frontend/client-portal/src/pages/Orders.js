import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useAuth();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${process.env.REACT_APP_ORDER_API || 'http://localhost:3002'}/api/orders`, {
        params: { clientId: user.id }
      });
      setOrders(response.data);
    } catch (error) {
      setError('Failed to fetch orders');
      console.error('Fetch orders error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      pending: 'status-pending',
      processing: 'status-processing',
      in_transit: 'status-transit',
      delivered: 'status-delivered',
      failed: 'status-failed',
      cancelled: 'status-cancelled'
    };
    
    return <span className={`status-badge ${statusClasses[status]}`}>{status.replace('_', ' ')}</span>;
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

  if (loading) return <div className="loading">Loading orders...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="orders-container">
      <div className="orders-header">
        <h1>My Orders</h1>
        <button onClick={fetchOrders} className="refresh-button">
          Refresh
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="no-orders">
          <p>No orders found</p>
        </div>
      ) : (
        <div className="orders-grid">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <h3>Order #{order.id}</h3>
                {getStatusBadge(order.status)}
              </div>
              
              <div className="order-details">
                <p><strong>Priority:</strong> {order.priority}</p>
                <p><strong>Created:</strong> {formatDate(order.created_at)}</p>
                <p><strong>Items:</strong> {order.items?.length || 0}</p>
                {order.delivery_address && (
                  <p><strong>Delivery:</strong> {JSON.parse(order.delivery_address).street}</p>
                )}
              </div>
              
              <div className="order-actions">
                <Link to={`/tracking/${order.id}`} className="track-button">
                  Track Order
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Orders;
