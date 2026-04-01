/* This file allows a new seller to register an account. */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

// This method renders the seller registration page.
export default function SellerRegister() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // This method sends the seller registration request to the backend.
  const handleRegister = async (event) => {
    event.preventDefault();

    try {
      const response = await api.registerSeller({ name, email, password, phone });
      login(response.data);
      navigate('/seller/dashboard');
    } catch (error) {
      console.error('Seller registration failed', error);
      alert('Registration failed! Email might already be in use.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '420px', margin: '40px auto' }}>
      <div className="card">
        <h1 style={{ fontSize: '24px', marginBottom: '8px' }}>Become a Seller</h1>
        <p style={{ color: 'var(--amz-text-light)', marginBottom: '20px' }}>
          Create your seller account and start listing products on Cartify.
        </p>

        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label className="input-label">Business / Your Name</label>
            <input
              type="text"
              className="input-field"
              required
              placeholder="Full name or business name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Email</label>
            <input
              type="email"
              className="input-field"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Phone Number</label>
            <input
              type="tel"
              className="input-field"
              placeholder="+91 90000 00000"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Password</label>
            <input
              type="password"
              className="input-field"
              required
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Create Seller Account
          </button>
        </form>

        <div style={{ marginTop: '20px', fontSize: '13px', textAlign: 'center' }}>
          <p>Already have a seller account? <Link to="/seller-login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
