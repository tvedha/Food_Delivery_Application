import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/foods');
        // Just take first 4 items as featured
        setFeatured(response.data.slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section style={{ 
        background: 'linear-gradient(135deg, var(--primary-light), var(--surface))',
        padding: 'var(--spacing-xxl) 0',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3.5rem', marginBottom: 'var(--spacing-md)' }}>
            Delicious Food, <span className="text-primary">Delivered Fast.</span>
          </h1>
          <p className="text-muted" style={{ fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto var(--spacing-lg)' }}>
            Experience the best meals from our top-rated chefs, right at your doorstep. Order now and satisfy your cravings!
          </p>
          <Link to="/menu" className="btn btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
            Explore Menu
          </Link>
        </div>
      </section>

      {/* Featured Foods */}
      <section className="container mt-xl mb-xl">
        <div className="flex justify-between items-center mb-lg">
          <h2>Featured Delights</h2>
          <Link to="/menu" className="text-primary" style={{ fontWeight: 600 }}>View All →</Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="card skeleton" style={{ height: '300px' }}></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-lg">
            {featured.map(food => (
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
      </section>
    </div>
  );
};

export default Home;
