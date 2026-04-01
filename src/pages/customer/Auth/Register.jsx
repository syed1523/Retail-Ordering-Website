/* This file allows a new customer to register an account. */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { api } from '../../../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // Handles the register button click
  const handleRegister = async (event) => {
    event.preventDefault();
    try {
      const response = await api.registerCustomer({ name, email, password });
      // Auto login after successful register
      login({ ...response.data, email });
      navigate('/');
    } catch (error) {
      alert("Registration failed! Email might exist.");
      console.error(error);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '400px', margin: '40px auto' }}>
      <div className="card">
        <h1 style={{ fontSize: '28px', marginBottom: '20px' }}>Create account</h1>
        
        <form onSubmit={handleRegister}>
          <div className="input-group">
            <label className="input-label">Your name</label>
            <input 
              type="text" 
              className="input-field" 
              required
              placeholder="First and last name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          
          <div className="input-group">
            <label className="input-label">Mobile number or email</label>
            <input 
              type="email" 
              className="input-field" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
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
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" className="btn btn-primary btn-block">
            Continue
          </button>
        </form>
        
        <div style={{ marginTop: '20px', fontSize: '13px' }}>
          <p>Already have an account? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
