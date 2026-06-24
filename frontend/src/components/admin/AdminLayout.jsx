import React from 'react';
import AdminSidebar from './AdminSidebar';
import AdminTopBar from './AdminTopBar';

const AdminLayout = ({ children, active }) => {
  return (
    <div className="admin-layout-wrapper">
      <AdminSidebar active={active} />
      <div className="admin-layout-main">
        <AdminTopBar />
        <main className="admin-layout-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
