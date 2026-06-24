import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const Register = () => {
  const [formData, setFormData] = useState({ full_name: '', email: '', mobile_number: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/register', formData);
      login(response.data.token, response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-xl animate-fade-in" style={{ maxWidth: '500px' }}>
      <div className="card" style={{ padding: 'var(--spacing-xl)' }}>
        <h1 className="mb-sm text-center">Create Account</h1>
        <p className="text-muted text-center mb-lg">Join Crave ERP today</p>
        
        {error && <div className="badge badge-danger mb-md p-sm" style={{ display: 'block', textAlign: 'center' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input type="text" name="full_name" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input type="email" name="email" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Mobile Number</label>
            <input type="tel" name="mobile_number" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Password</label>
            <input type="password" name="password" required className="input-field" onChange={handleChange} />
          </div>
          
          <button type="submit" className="btn btn-primary mt-md" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        
        <p className="text-center mt-lg text-sm">
          Already have an account? <Link to="/login" className="text-primary" style={{ fontWeight: 600 }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
