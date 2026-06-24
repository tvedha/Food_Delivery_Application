import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';

const FoodDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  const [food, setFood] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/foods/${id}`);
        setFood(response.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, [id]);

  const handleAddToCart = () => {
    if (food) {
      addToCart(food, quantity);
      navigate('/cart');
    }
  };

  if (loading) {
    return <div className="container mt-xl text-center"><div className="skeleton" style={{ height: '400px', borderRadius: 'var(--border-radius-lg)' }}></div></div>;
  }

  if (!food) {
    return <div className="container mt-xl text-center"><h2>Food not found</h2></div>;
  }

  return (
    <div className="container mt-xl mb-xl animate-fade-in">
      <div className="card grid md:grid-cols-2" style={{ overflow: 'hidden', borderRadius: 'var(--border-radius-lg)' }}>
        <div style={{
          minHeight: '400px',
          backgroundImage: `url(${food.image_url})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}></div>
        
        <div style={{ padding: 'var(--spacing-xl)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{ marginBottom: 'var(--spacing-sm)' }}>{food.food_name}</h1>
          <p className="text-muted" style={{ fontSize: '1.1rem', marginBottom: 'var(--spacing-lg)' }}>
            {food.description}
          </p>
          
          <div className="flex items-center gap-md mb-lg">
            <span style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--primary)' }}>
              ₹{Number(food.price).toFixed(2)}
            </span>
            {/* {food.available_stock > 0 ? (
              <span className="badge badge-success">In Stock ({food.available_stock})</span>
            ) : (
              <span className="badge badge-danger">Out of Stock</span>
            )} */}
          </div>

          <div className="flex items-center gap-md mb-lg" style={{ padding: 'var(--spacing-md)', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--border-radius-md)' }}>
            <span style={{ fontWeight: 600 }}>Quantity:</span>
            <div className="flex items-center gap-sm">
              <button 
                className="btn btn-outline btn-sm"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >-</button>
              <span style={{ width: '30px', textAlign: 'center', fontWeight: 'bold' }}>{quantity}</span>
              <button 
                className="btn btn-outline btn-sm"
                onClick={() => setQuantity(Math.min(food.available_stock, quantity + 1))}
                disabled={quantity >= food.available_stock}
              >+</button>
            </div>
          </div>

          <button 
            className="btn btn-primary" 
            style={{ padding: '16px', fontSize: '1.1rem', width: '100%' }}
            onClick={handleAddToCart}
            disabled={food.available_stock === 0}
          >
            {food.available_stock === 0 ? 'Out of Stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FoodDetail;
