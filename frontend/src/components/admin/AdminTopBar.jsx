import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AdminTopBar = () => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showOutletMenu, setShowOutletMenu] = useState(false);
  
  const notifyRef = useRef(null);
  const profileRef = useRef(null);
  const outletRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifyRef.current && !notifyRef.current.contains(event.target)) setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setShowProfileMenu(false);
      if (outletRef.current && !outletRef.current.contains(event.target)) setShowOutletMenu(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin');
  };

  return (
    <header className="admin-topbar">
      <div className="admin-topbar-left"></div>
      
      <div className="admin-topbar-right flex items-center gap-lg">
        
        {/* Notifications */}
        <div className="admin-notification-icon relative cursor-pointer" ref={notifyRef} onClick={() => setShowNotifications(!showNotifications)}>
          🔔
          <span className="admin-notification-badge">3</span>
          
          {showNotifications && (
            <div className="admin-dropdown-menu">
              <div className="admin-dropdown-header">Notifications</div>
              <div className="admin-dropdown-item">New order #ORD-128 received</div>
              <div className="admin-dropdown-item">Order #ORD-125 is out for delivery</div>
              <div className="admin-dropdown-item">Low stock alert: Classic Cheeseburger</div>
              <div className="admin-dropdown-footer">View All</div>
            </div>
          )}
        </div>
        
        {/* Outlet Selector */}
        <div className="admin-outlet-selector relative cursor-pointer" ref={outletRef} onClick={() => setShowOutletMenu(!showOutletMenu)}>
          <div className="flex items-center gap-xs">
            🏪 Main Outlet <span className="caret">▼</span>
          </div>
          
          {showOutletMenu && (
            <div className="admin-dropdown-menu">
              <div className="admin-dropdown-item active">Main Outlet</div>
              <div className="admin-dropdown-item">Downtown Branch</div>
              <div className="admin-dropdown-item">Airport Kiosk</div>
            </div>
          )}
        </div>
        
        {/* Profile Menu */}
        <div className="admin-profile relative cursor-pointer" ref={profileRef} onClick={() => setShowProfileMenu(!showProfileMenu)}>
          <div className="flex items-center gap-sm">
            <div className="admin-avatar">A</div>
            <span>Admin</span>
            <span className="caret">▼</span>
          </div>
          
          {showProfileMenu && (
            <div className="admin-dropdown-menu" style={{ right: 0, minWidth: '150px' }}>
              <div className="admin-dropdown-item">👤 My Profile</div>
              <div className="admin-dropdown-item">⚙️ Settings</div>
              <div className="admin-dropdown-divider"></div>
              <div className="admin-dropdown-item text-danger" onClick={handleLogout}>🚪 Logout</div>
            </div>
          )}
        </div>
        
      </div>
    </header>
  );
};

export default AdminTopBar;
