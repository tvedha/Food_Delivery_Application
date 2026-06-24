import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Checkout = () => {
  const { cart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    customer_name: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const DELIVERY_FEE = 5.00;
  const grandTotal = cartTotal + (cartTotal > 0 ? DELIVERY_FEE : 0);

  if (cart.length === 0) {
    navigate('/cart');
    return null;
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Pre-fill form if user is logged in (run once when user is available)
  React.useEffect(() => {
    if (user && !formData.customer_name) {
      setFormData(prev => ({
        ...prev,
        customer_name: user.full_name || '',
        phone: user.mobile_number || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const orderPayload = {
        ...formData,
        payment_method: 'COD', // Initial requirement
        cart_items: cart,
        total_amount: grandTotal,
        user_id: user ? user.id : null
      };

      const response = await axios.post('http://localhost:5000/api/orders', orderPayload);
      clearCart();
      alert(`Order placed successfully! Your Order Number is: ${response.data.order_number}`);
      navigate('/');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-xl mb-xl animate-fade-in">
      <h1 className="mb-lg text-center">Checkout</h1>
      
      <div className="grid lg:grid-cols-2 gap-xl">
        <div className="card" style={{ padding: 'var(--spacing-lg)' }}>
          <h3 className="mb-md">Delivery Details</h3>
          {error && <div className="badge badge-danger mb-md" style={{ display: 'block', padding: '12px' }}>{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Full Name *</label>
              <input type="text" name="customer_name" required className="input-field" value={formData.customer_name} onChange={handleChange} />
            </div>
            
            <div className="input-group">
              <label className="input-label">Phone Number *</label>
              <input type="tel" name="phone" required className="input-field" value={formData.phone} onChange={handleChange} />
            </div>
            
            <div className="input-group">
              <label className="input-label">Email (Optional)</label>
              <input type="email" name="email" className="input-field" value={formData.email} onChange={handleChange} />
            </div>
            
            <div className="input-group">
              <label className="input-label">Delivery Address *</label>
              <textarea name="address" required className="input-field" rows="3" value={formData.address} onChange={handleChange}></textarea>
            </div>
            
            <div className="input-group">
              <label className="input-label">Order Notes</label>
              <textarea name="notes" className="input-field" rows="2" placeholder="Any special instructions?" value={formData.notes} onChange={handleChange}></textarea>
            </div>
            
            <div className="mt-lg p-md" style={{ backgroundColor: 'var(--bg-color)', borderRadius: 'var(--border-radius-sm)', padding: 'var(--spacing-md)' }}>
              <strong>Payment Method:</strong> Cash On Delivery (COD)
            </div>

            <button type="submit" className="btn btn-primary mt-md" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Processing...' : `Place Order • ₹${grandTotal.toFixed(2)}`}
            </button>
          </form>
        </div>

        <div>
          <div className="card" style={{ padding: 'var(--spacing-lg)', backgroundColor: 'var(--bg-color)', border: 'none' }}>
            <h3 className="mb-md">Order Summary</h3>
            <div className="mb-md">
              {cart.map(item => (
                <div key={item.id} className="flex justify-between mb-sm text-sm">
                  <span>{item.quantity}x {item.food_name}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between mb-sm text-muted">
              <span>Subtotal</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-md text-muted">
              <span>Delivery Fee</span>
              <span>₹{DELIVERY_FEE.toFixed(2)}</span>
            </div>
            <div className="flex justify-between" style={{ paddingTop: 'var(--spacing-md)', borderTop: '1px solid var(--border-color)' }}>
              <strong>Total to Pay</strong>
              <strong className="text-primary">₹{grandTotal.toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
