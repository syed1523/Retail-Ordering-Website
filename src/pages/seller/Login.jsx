/* This file allows a seller admin to log into their dashboard. */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { normalizeRole, useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

// This method renders the seller login page.
export default function SellerLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // This method sends the seller login request to the backend.
  const handleSellerLogin = async (event) => {
    event.preventDefault();

    try {
      const response = await api.login({ email, password });
      const normalizedRole = normalizeRole(response.data.role);

      if (normalizedRole !== 'seller') {
        alert('Not a seller admin!');
        return;
      }

      login(response.data);
      navigate('/seller/dashboard');
    } catch (error) {
      console.error('Seller login failed', error);
      alert('Seller login failed.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '400px', margin: '40px auto' }}>
      <div className="card">
        <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>Seller Central</h1>
        <p style={{ color: 'var(--amz-text-light)', marginBottom: '20px' }}>
          Welcome back! Please sign in to manage your products.
        </p>

        <form onSubmit={handleSellerLogin}>
          <div className="input-group">
            <label className="input-label">Email</label>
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
            Sign in as Seller
          </button>
        </form>
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <p style={{ color: 'var(--amz-text-light)', fontSize: '13px', marginBottom: '10px' }}>New to selling on Cartify?</p>
        <Link to="/seller-register" className="btn btn-secondary btn-block">
          Register as a Seller
        </Link>
      </div>
    </div>
  );
}
