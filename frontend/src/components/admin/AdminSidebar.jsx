import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const AdminSidebar = ({ active }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    navigate('/admin');
  };

  const NavGroup = ({ title }) => (
    <div className="admin-sidebar-group-title">{title}</div>
  );

  const NavItem = ({ to, icon, label, id }) => (
    <Link to={to} className={`admin-sidebar-item ${active === id ? 'active' : ''}`}>
      <span className="icon">{icon}</span>
      <span className="label">{label}</span>
    </Link>
  );

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-header flex items-center gap-sm">
        <span className="menu-icon">≡</span>
        <h2 className="admin-brand">Crave ERP</h2>
      </div>

      <div className="admin-sidebar-content">
        <NavItem to="/admin/dashboard" icon="🏠" label="Dashboard" id="dashboard" />
        
        <NavGroup title="ORDERS" />
        <NavItem to="/admin/orders" icon="📋" label="Orders" id="orders" />
        <NavItem to="#" icon="🕒" label="Order History" id="order-history" />

        <NavGroup title="MENU" />
        <NavItem to="#" icon="📁" label="Categories" id="categories" />
        <NavItem to="#" icon="🍔" label="Food Items" id="food-items" />
        <NavItem to="#" icon="🛠️" label="Modifiers" id="modifiers" />

        <NavGroup title="CUSTOMERS" />
        <NavItem to="/admin/users" icon="👥" label="Customers" id="users" />

        <NavGroup title="INVENTORY" />
        <NavItem to="#" icon="📦" label="Inventory" id="inventory" />
        <NavItem to="#" icon="📊" label="Stock Logs" id="stock-logs" />

        <NavGroup title="REPORTS" />
        <NavItem to="#" icon="📈" label="Sales Report" id="sales-report" />
        <NavItem to="#" icon="⭐" label="Popular Items" id="popular-items" />

        <NavGroup title="SETTINGS" />
        <NavItem to="#" icon="🏪" label="Outlets" id="outlets" />
        <NavItem to="#" icon="👤" label="Users" id="users" />
        <NavItem to="#" icon="⚙️" label="Settings" id="settings" />
      </div>

      <div className="admin-sidebar-footer">
        <button className="admin-logout-btn" onClick={handleLogout}>
          <span className="icon">🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
