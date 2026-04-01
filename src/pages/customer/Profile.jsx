import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

export default function Profile() {
  const { user, login } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user?.id) {
      loadProfile(user.id);
    }
  }, [user?.id]);

  const loadProfile = async (userId) => {
    try {
      const response = await api.getUserProfile(userId);
      const data = response.data;
      if (data) {
        setName(data.name || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
        setAddress(data.address || '');
      }
    } catch (error) {
      console.error('Failed to load profile', error);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const response = await api.updateProfile(user.id, { name, phone, address });
      // Keep existing token
      login({ ...response.data, token: user.token, email: user.email });
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Failed to update profile', error);
      setMessage('Failed to update profile.');
    }
  };

  return (
    <div className="container" style={{ maxWidth: '500px', margin: '40px auto' }}>
      <div className="card">
        <h1>Your Profile</h1>
        <p style={{ marginTop: '8px', color: 'var(--amz-text-light)' }}>
          Manage your personal details and default shipping address here.
        </p>

        {message && (
          <div style={{ marginTop: '16px', padding: '12px', borderRadius: '8px', background: message.includes('Failed') ? '#ffeef0' : '#e6f4ea', color: message.includes('Failed') ? 'var(--amz-danger)' : 'var(--amz-success)' }}>
            {message}
          </div>
        )}

        <form onSubmit={handleUpdate} style={{ display: 'grid', gap: '20px', marginTop: '24px' }}>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Name</label>
            <input
              type="text"
              className="input-field"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Email (Cannot be changed)</label>
            <input
              type="email"
              className="input-field"
              disabled
              value={email}
            />
          </div>

          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Phone Number</label>
            <input
              type="tel"
              className="input-field"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Default Shipping Address</label>
            <textarea
              className="input-field"
              rows="4"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Enter your complete delivery address"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block">
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}
