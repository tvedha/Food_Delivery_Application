import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/customer/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(response.data);
      } catch (err) {
        console.error(err);
      }
    };
    if (token) fetchData();
  }, [token]);

  if (!data) return <div className="container mt-xl skeleton" style={{ height: '300px' }}></div>;

  return (
    <div className="container mt-xl animate-fade-in">
      <h1 className="mb-sm">Welcome back, {user.full_name.split(' ')[0]}!</h1>
      <p className="text-muted mb-lg">Here's what's happening with your account today.</p>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-md mb-xl">
        <div className="card text-center" style={{ padding: 'var(--spacing-md)', borderTop: '4px solid var(--primary)' }}>
          <h2 style={{ fontSize: '2rem' }}>{data.stats.total}</h2>
          <p className="text-muted text-sm font-bold uppercase">Total Orders</p>
        </div>
        <div className="card text-center" style={{ padding: 'var(--spacing-md)', borderTop: '4px solid var(--warning)' }}>
          <h2 style={{ fontSize: '2rem' }}>{data.stats.pending}</h2>
          <p className="text-muted text-sm font-bold uppercase">Active Orders</p>
        </div>
        <div className="card text-center" style={{ padding: 'var(--spacing-md)', borderTop: '4px solid var(--success)' }}>
          <h2 style={{ fontSize: '2rem' }}>{data.stats.delivered}</h2>
          <p className="text-muted text-sm font-bold uppercase">Delivered</p>
        </div>
        <div className="card text-center" style={{ padding: 'var(--spacing-md)', borderTop: '4px solid var(--danger)' }}>
          <h2 style={{ fontSize: '2rem' }}>{data.stats.cancelled}</h2>
          <p className="text-muted text-sm font-bold uppercase">Cancelled</p>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="flex justify-between items-center mb-md">
        <h2>Recent Orders</h2>
        <Link to="/orders" className="text-primary" style={{ fontWeight: 600 }}>View All</Link>
      </div>
      
      <div className="card mb-xl">
        {data.recentOrders.length === 0 ? (
          <div style={{ padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <p className="text-muted mb-md">You haven't placed any orders yet.</p>
            <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: 'var(--surface-hover)', borderBottom: '1px solid var(--border-color)' }}>
                <tr>
                  <th style={{ padding: 'var(--spacing-md)' }}>Order ID</th>
                  <th style={{ padding: 'var(--spacing-md)' }}>Date</th>
                  <th style={{ padding: 'var(--spacing-md)' }}>Status</th>
                  <th style={{ padding: 'var(--spacing-md)' }}>Total</th>
                  <th style={{ padding: 'var(--spacing-md)' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map(order => (
                  <tr key={order.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: 'var(--spacing-md)', fontWeight: 600 }}>{order.order_number}</td>
                    <td style={{ padding: 'var(--spacing-md)' }}>{new Date(order.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: 'var(--spacing-md)' }}>
                      <span className={`badge ${order.order_status === 'Pending' ? 'badge-warning' : order.order_status === 'Completed' || order.order_status === 'Delivered' ? 'badge-success' : order.order_status === 'Cancelled' ? 'badge-danger' : 'badge-primary'}`}>
                        {order.order_status}
                      </span>
                    </td>
                    <td style={{ padding: 'var(--spacing-md)' }}>₹{Number(order.total_amount).toFixed(2)}</td>
                    <td style={{ padding: 'var(--spacing-md)' }}>
                      <Link to={`/track-order/${order.id}`} className="btn btn-outline btn-sm">Track</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
