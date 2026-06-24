import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user, token } = useAuth();
  const [formData, setFormData] = useState({ full_name: '', mobile_number: '', password: '' });
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name || '',
        mobile_number: user.mobile_number || '',
        password: ''
      });
    }
  }, [user]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    try {
      await axios.put('http://localhost:5000/api/customer/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess('Profile updated successfully');
      setFormData(prev => ({ ...prev, password: '' }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-xl animate-fade-in" style={{ maxWidth: '600px' }}>
      <h1 className="mb-lg">My Profile</h1>
      
      <div className="card" style={{ padding: 'var(--spacing-xl)' }}>
        {success && <div className="badge badge-success mb-md p-sm" style={{ display: 'block', textAlign: 'center' }}>{success}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Email Address (Cannot be changed)</label>
            <input type="email" className="input-field" value={user?.email || ''} disabled style={{ backgroundColor: 'var(--surface-hover)', cursor: 'not-allowed' }} />
          </div>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input type="text" name="full_name" required className="input-field" value={formData.full_name} onChange={handleChange} />
          </div>
          <div className="input-group">
            <label className="input-label">Mobile Number</label>
            <input type="tel" name="mobile_number" required className="input-field" value={formData.mobile_number} onChange={handleChange} />
          </div>
          <div className="input-group">
            <label className="input-label">New Password (leave blank to keep current)</label>
            <input type="password" name="password" className="input-field" value={formData.password} onChange={handleChange} />
          </div>
          
          <button type="submit" className="btn btn-primary mt-md" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
