import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/admin/AdminLayout';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) return;
    try {
      const response = await axios.get('http://localhost:5000/api/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <AdminLayout active="users">
      <div className="admin-page-header">
        <div>
          <h1>User Management</h1>
          <p>View all registered customers and guest users</p>
        </div>
      </div>

      <div className="admin-main-content">
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Created At / First Order</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, index) => (
                <tr key={index}>
                  <td>
                    <span className={`admin-badge ${user.type === 'Registered' ? 'admin-badge-completed' : 'admin-badge-preparing'}`}>
                      {user.type}
                    </span>
                  </td>
                  <td className="font-medium">{user.name}</td>
                  <td>{user.email || 'N/A'}</td>
                  <td>{user.phone}</td>
                  <td>{new Date(user.created_at).toLocaleString()}</td>
                </tr>
              ))}
              {users.length === 0 && !loading && (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>No users found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};

export default Users;
