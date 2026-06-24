import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Cart = () => {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  const DELIVERY_FEE = 5.00;
  const grandTotal = cartTotal + (cartTotal > 0 ? DELIVERY_FEE : 0);

  if (cart.length === 0) {
    return (
      <div className="container mt-xl text-center animate-fade-in">
        <div style={{ padding: 'var(--spacing-xxl)', backgroundColor: 'var(--surface)', borderRadius: 'var(--border-radius-lg)' }}>
          <h2 className="mb-md">Your cart is empty</h2>
          <p className="text-muted mb-lg">Looks like you haven't added anything to your cart yet.</p>
          <Link to="/menu" className="btn btn-primary">Browse Menu</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-xl mb-xl animate-fade-in">
      <h1 className="mb-lg">Your Cart</h1>
      
      <div className="grid lg:grid-cols-3 gap-lg">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="card" style={{ padding: 'var(--spacing-md)' }}>
            {cart.map(item => (
              <div key={item.id} className="flex items-center justify-between" style={{ padding: 'var(--spacing-md) 0', borderBottom: '1px solid var(--border-color)' }}>
                <div className="flex items-center gap-md">
                  <div style={{
                    width: '80px', height: '80px',
                    backgroundImage: `url(${item.image_url})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    borderRadius: 'var(--border-radius-sm)'
                  }}></div>
                  <div>
                    <h4 style={{ marginBottom: '4px' }}>{item.food_name}</h4>
                    <span className="text-primary font-bold">₹{Number(item.price).toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-md">
                  <div className="flex items-center gap-sm">
                    <button className="btn btn-outline btn-sm" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                    <span style={{ width: '20px', textAlign: 'center' }}>{item.quantity}</span>
                    <button className="btn btn-outline btn-sm" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                  </div>
                  <button 
                    className="text-danger"
                    style={{ padding: '8px', cursor: 'pointer' }}
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="card" style={{ padding: 'var(--spacing-lg)' }}>
            <h3 className="mb-md">Order Summary</h3>
            
            <div className="flex justify-between mb-sm">
              <span className="text-muted">Subtotal</span>
              <span>₹{cartTotal.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between mb-md">
              <span className="text-muted">Delivery Fee</span>
              <span>₹{DELIVERY_FEE.toFixed(2)}</span>
            </div>
            
            <div className="flex justify-between mb-lg" style={{ paddingTop: 'var(--spacing-md)', borderTop: '1px solid var(--border-color)' }}>
              <span style={{ fontWeight: 700, fontSize: '1.2rem' }}>Grand Total</span>
              <span style={{ fontWeight: 700, fontSize: '1.2rem', color: 'var(--primary)' }}>₹{grandTotal.toFixed(2)}</span>
            </div>
            
            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
