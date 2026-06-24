import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const BottomNav = () => {
  const { cartCount } = useCart();
  const { user } = useAuth();
  const location = useLocation();

  const isAdmin = location.pathname.startsWith('/admin');
  if (isAdmin) return null;

  return (
    <div className="bottom-nav">
      <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}>
        <span className="icon">🏠</span>
        <span className="label">Home</span>
      </Link>
      <Link to="/menu" className={`nav-item ${location.pathname === '/menu' ? 'active' : ''}`}>
        <span className="icon">🍔</span>
        <span className="label">Menu</span>
      </Link>
      <Link to="/cart" className={`nav-item ${location.pathname === '/cart' ? 'active' : ''}`}>
        <div style={{ position: 'relative' }}>
          <span className="icon">🛒</span>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </div>
        <span className="label">Cart</span>
      </Link>
      {user ? (
        <>
          <Link to="/dashboard" className={`nav-item ${location.pathname.startsWith('/dashboard') ? 'active' : ''}`}>
            <span className="icon">📋</span>
            <span className="label">Orders</span>
          </Link>
          <Link to="/profile" className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`}>
            <span className="icon">👤</span>
            <span className="label">Profile</span>
          </Link>
        </>
      ) : (
        <Link to="/login" className={`nav-item ${location.pathname === '/login' ? 'active' : ''}`}>
          <span className="icon">👤</span>
          <span className="label">Login</span>
        </Link>
      )}
    </div>
  );
};

export default BottomNav;
