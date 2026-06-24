import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { cartCount } = useCart();
  const { user, logout } = useAuth();
  const location = useLocation();

  const isAdmin = location.pathname.startsWith('/admin');

  if (isAdmin) return null;

  return (
    <nav className="navbar">
      <div className="container flex items-center justify-between">
        <Link to="/" className="nav-brand">Crave ERP</Link>
        
        <div className="nav-links" style={{ '@media (max-width: 768px)': { display: 'none' } }}>
          <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>Home</Link>
          <Link to="/menu" className={`nav-link ${location.pathname === '/menu' ? 'active' : ''}`}>Menu</Link>
          
          {user ? (
            <>
              <Link to="/dashboard" className={`nav-link ${location.pathname.startsWith('/dashboard') ? 'active' : ''}`}>Dashboard</Link>
              <div style={{ position: 'relative', display: 'inline-block', cursor: 'pointer' }} className="nav-link" onClick={logout}>
                Logout
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className={`nav-link ${location.pathname === '/login' ? 'active' : ''}`}>Login</Link>
              <Link to="/register" className={`nav-link ${location.pathname === '/register' ? 'active' : ''}`}>Register</Link>
            </>
          )}

          <Link to="/cart" className="btn btn-primary btn-sm flex items-center gap-sm ml-sm">
            <span>Cart</span>
            {cartCount > 0 && (
              <span style={{
                background: 'white', color: 'var(--primary)', 
                borderRadius: '50%', padding: '2px 8px', fontSize: '0.8rem', fontWeight: 'bold'
              }}>
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
