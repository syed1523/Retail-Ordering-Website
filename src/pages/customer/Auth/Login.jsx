/* This file allows a customer to log into their account. */
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { normalizeRole, useAuth } from '../../../contexts/AuthContext';
import { api } from '../../../services/api';

// This method renders the customer login page.
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // This method chooses where to send the user after login.
  const goToDashboard = (role) => {
    const normalizedRole = normalizeRole(role);

    if (normalizedRole === 'seller') {
      navigate('/seller/dashboard');
      return;
    }

    if (normalizedRole === 'admin') {
      navigate('/admin/dashboard');
      return;
    }

    navigate('/');
  };

  // This method sends the login request to the backend.
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      const response = await api.login({ email, password });
      login(response.data);
      goToDashboard(response.data.role);
    } catch (error) {
      console.error('Login failed', error);
      alert('Login failed! Please check your credentials.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '420px', margin: '40px auto' }}>
      <div className="card">
        <h1 style={{ fontSize: '28px', marginBottom: '20px' }}>Sign in</h1>

        <form onSubmit={handleSubmit}>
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
            Continue
          </button>
        </form>

        <div style={{ marginTop: '20px', fontSize: '12px', textAlign: 'center' }}>
          <p>By continuing, you agree to Cartify&apos;s Conditions of Use and Privacy Notice.</p>
        </div>
      </div>

      <div style={{ marginTop: '20px', textAlign: 'center' }}>
        <p style={{ color: 'var(--amz-text-light)', fontSize: '13px', marginBottom: '10px' }}>New to Cartify?</p>
        <Link to="/register" className="btn btn-secondary btn-block">
          Create your Cartify account
        </Link>
      </div>
    </div>
  );
}
