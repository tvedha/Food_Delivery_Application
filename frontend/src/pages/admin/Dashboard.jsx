import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import AdminLayout from '../../components/admin/AdminLayout';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (!token) {
      navigate('/admin');
      return;
    }

    const fetchStats = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(response.data);
      } catch (err) {
        if (err.response?.status === 401) navigate('/admin');
        console.error(err);
      }
    };
    fetchStats();
  }, [navigate]);

  if (!stats) return <AdminLayout active="dashboard"><div className="skeleton" style={{ height: '200px' }}></div></AdminLayout>;

  return (
    <AdminLayout active="dashboard">
      <h1 className="mb-lg">Dashboard Overview</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg animate-fade-in">
        <div className="card" style={{ padding: 'var(--spacing-lg)', borderLeft: '4px solid var(--primary)' }}>
          <p className="text-muted mb-sm text-sm font-bold uppercase">Total Orders</p>
          <h2>{stats.totalOrders}</h2>
        </div>
        <div className="card" style={{ padding: 'var(--spacing-lg)', borderLeft: '4px solid var(--warning)' }}>
          <p className="text-muted mb-sm text-sm font-bold uppercase">Pending Orders</p>
          <h2>{stats.pendingOrders}</h2>
        </div>
        <div className="card" style={{ padding: 'var(--spacing-lg)', borderLeft: '4px solid var(--success)' }}>
          <p className="text-muted mb-sm text-sm font-bold uppercase">Completed Orders</p>
          <h2>{stats.completedOrders}</h2>
        </div>
        <div className="card" style={{ padding: 'var(--spacing-lg)', borderLeft: '4px solid var(--secondary)' }}>
          <p className="text-muted mb-sm text-sm font-bold uppercase">Total Revenue</p>
          <h2>₹{stats.revenue.toFixed(2)}</h2>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
