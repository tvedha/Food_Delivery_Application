import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const MyOrders = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState(''); // '', '7', '30', '90'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const url = filter ? `http://localhost:5000/api/customer/orders?days=${filter}` : 'http://localhost:5000/api/customer/orders';
        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchOrders();
  }, [token, filter]);

  return (
    <div className="container mt-xl animate-fade-in">
      <div className="flex justify-between items-center mb-lg">
        <h1>Order History</h1>
        <select className="input-field" style={{ width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Time</option>
          <option value="7">Last 7 Days</option>
          <option value="30">Last 30 Days</option>
          <option value="90">Last 90 Days</option>
        </select>
      </div>

      {loading ? (
        <div className="skeleton" style={{ height: '400px' }}></div>
      ) : orders.length === 0 ? (
        <div className="card text-center" style={{ padding: 'var(--spacing-xxl)' }}>
          <p className="text-muted mb-md">No orders found for the selected filter.</p>
        </div>
      ) : (
        <div className="grid gap-md">
          {orders.map(order => (
            <div key={order.id} className="card flex justify-between items-center flex-wrap gap-md" style={{ padding: 'var(--spacing-md)' }}>
              <div>
                <h3 className="mb-xs">{order.order_number}</h3>
                <p className="text-sm text-muted">Placed on: {new Date(order.created_at).toLocaleDateString()}</p>
                <div className="mt-sm">
                  <span className={`badge ${order.order_status === 'Pending' ? 'badge-warning' : order.order_status === 'Completed' || order.order_status === 'Delivered' ? 'badge-success' : order.order_status === 'Cancelled' ? 'badge-danger' : 'badge-primary'}`}>
                    {order.order_status}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '8px' }}>
                  ₹{Number(order.total_amount).toFixed(2)}
                </div>
                <div className="flex gap-sm justify-end">
                  <Link to={`/track-order/${order.id}`} className="btn btn-outline btn-sm">Track Order</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;
