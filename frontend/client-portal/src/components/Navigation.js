import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import './Navigation.css';

const Navigation = () => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path) => {
    return location.pathname === path ? 'active' : '';
  };

  return (
    <nav className="navigation">
      <div className="nav-brand">
        <h2>SwiftTrack</h2>
      </div>
      
      <div className="nav-links">
        <Link to="/orders" className={`nav-link ${isActive('/orders')}`}>
          Orders
        </Link>
      </div>
      
      <div className="nav-user">
        <span className="user-info">
          Welcome, {user?.firstName || user?.email}
        </span>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navigation;
