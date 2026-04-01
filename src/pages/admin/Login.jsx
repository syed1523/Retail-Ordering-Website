/* This file allows an inventory admin to log into their dashboard. */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { normalizeRole, useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

// This method renders the admin login page.
export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // This method sends the admin login request to the backend.
  const handleAdminLogin = async (event) => {
    event.preventDefault();

    try {
      const response = await api.login({ email, password });
      const normalizedRole = normalizeRole(response.data.role);

      if (normalizedRole !== 'admin') {
        alert('Not an inventory admin!');
        return;
      }

      login(response.data);
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Admin login failed', error);
      alert('Admin login failed.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '400px', margin: '40px auto' }}>
      <div className="card">
        <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>Inventory Admin Login</h1>

        <form onSubmit={handleAdminLogin}>
          <div className="input-group">
            <label className="input-label">Admin Email</label>
            <input
              type="email"
              className="input-field"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <input
              type="password"
              className="input-field"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Login to Admin tools
          </button>
        </form>
      </div>
    </div>
  );
}
