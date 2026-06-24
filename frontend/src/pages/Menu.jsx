import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Menu = () => {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [foodsRes, catRes] = await Promise.all([
          axios.get('http://localhost:5000/api/foods'),
          axios.get('http://localhost:5000/api/categories')
        ]);
        setFoods(foodsRes.data);
        setCategories([{ id: 'all', category_name: 'All' }, ...catRes.data]);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredFoods = activeCategory === 'All' 
    ? foods 
    : foods.filter(f => f.category_name === activeCategory);

  return (
    <div className="container mt-xl mb-xl animate-fade-in">
      <h1 className="text-center mb-md">Our Menu</h1>
      <p className="text-center text-muted mb-lg" style={{ maxWidth: '600px', margin: '0 auto var(--spacing-xl)' }}>
        Discover our wide range of delicious items. From burgers to pizzas, we have something for everyone.
      </p>

      {/* Category Filter */}
      <div className="flex justify-center gap-sm mb-lg" style={{ flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <button
            key={cat.id}
            className={`btn ${activeCategory === cat.category_name ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveCategory(cat.category_name)}
            style={{ borderRadius: 'var(--border-radius-sm)', padding: '8px 16px' }}
          >
            {cat.category_name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
          {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
            <div key={i} className="card skeleton" style={{ height: '300px' }}></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
          {filteredFoods.map(food => (
            <div key={food.id} className="card flex-col">
              <div style={{
                height: '200px',
                backgroundImage: `url(${food.image_url})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}></div>
              <div style={{ padding: 'var(--spacing-md)' }}>
                <span className="badge badge-primary mb-sm">{food.category_name}</span>
                <h3 style={{ fontSize: '1.2rem', marginBottom: 'var(--spacing-xs)' }}>{food.food_name}</h3>
                <p className="text-muted" style={{ marginBottom: 'var(--spacing-md)', fontSize: '0.9rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {food.description}
                </p>
                <div className="flex justify-between items-center">
                  <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>₹{Number(food.price).toFixed(2)}</span>
                  <Link to={`/food/${food.id}`} className="btn btn-outline btn-sm">View Details</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Menu;
