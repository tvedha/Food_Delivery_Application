import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const OrderTracking = () => {
  const { id } = useParams();
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/customer/orders/${id}/track`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    if (token) fetchOrder();
  }, [id, token]);

  if (loading) return <div className="container mt-xl skeleton" style={{ height: '400px' }}></div>;
  if (!data) return <div className="container mt-xl text-center"><p>Order not found.</p></div>;

  const STATUS_FLOW = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'];
  
  // Find current status index to show progress
  const currentStatusIndex = data.order_status === 'Cancelled' ? -1 : STATUS_FLOW.indexOf(data.order_status);

  return (
    <div className="container mt-xl mb-xl animate-fade-in">
      <Link to="/orders" className="text-muted mb-md" style={{ display: 'inline-block' }}>← Back to Orders</Link>
      <h1 className="mb-sm">Order {data.order_number}</h1>
      <p className="text-muted mb-lg">Placed on {new Date(data.created_at).toLocaleString()}</p>

      <div className="grid lg:grid-cols-2 gap-xl">
        <div className="card" style={{ padding: 'var(--spacing-xl)' }}>
          <h3 className="mb-lg">Tracking Timeline</h3>
          
          <div className="stepper">
            {data.order_status === 'Cancelled' ? (
              <div className="stepper-item cancelled">
                <div className="stepper-icon">✕</div>
                <div className="stepper-content">
                  <div className="stepper-title text-danger">Cancelled</div>
                  <div className="stepper-desc">This order has been cancelled.</div>
                </div>
              </div>
            ) : (
              STATUS_FLOW.map((status, index) => {
                const isCompleted = index <= currentStatusIndex;
                const isActive = index === currentStatusIndex;
                return (
                  <div key={status} className={`stepper-item ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
                    <div className="stepper-icon">{isCompleted ? '✓' : ''}</div>
                    <div className="stepper-content">
                      <div className="stepper-title" style={{ color: isActive ? 'var(--primary)' : 'inherit' }}>{status}</div>
                      {isActive && <div className="stepper-desc text-primary font-bold">Current Status</div>}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        <div>
          <div className="card mb-lg" style={{ padding: 'var(--spacing-lg)' }}>
            <h3 className="mb-md">Delivery Details</h3>
            <p><strong>Name:</strong> {data.customer_name}</p>
            <p><strong>Phone:</strong> {data.phone}</p>
            <p><strong>Address:</strong> {data.address}</p>
            <p className="mt-sm"><strong>Payment Method:</strong> {data.payment_method} ({data.payment_status})</p>
          </div>

          <div className="card" style={{ padding: 'var(--spacing-lg)' }}>
            <h3 className="mb-md">Items Ordered</h3>
            {data.items.map(item => (
              <div key={item.id} className="flex justify-between text-sm mb-sm border-bottom pb-sm">
                <span>{item.quantity}x {item.food_name}</span>
                <span>₹{Number(item.subtotal).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between mt-md pt-sm" style={{ borderTop: '1px solid var(--border-color)', fontWeight: 'bold' }}>
              <span>Total</span>
              <span className="text-primary">₹{Number(data.total_amount).toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTracking;
