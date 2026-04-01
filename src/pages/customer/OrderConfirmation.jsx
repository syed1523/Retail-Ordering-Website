import React from 'react';
import { Link, useParams } from 'react-router-dom';

export default function OrderConfirmation() {
  const { id } = useParams();

  return (
    <div className="container" style={{ maxWidth: '600px', margin: '40px auto', textAlign: 'center' }}>
      <div className="card" style={{ padding: '40px' }}>
        <div style={{
          width: '64px',
          height: '64px',
          borderRadius: '50%',
          background: 'var(--amz-success)',
          color: 'var(--amz-white)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '32px',
          margin: '0 auto 20px auto'
        }}>
          ✓
        </div>
        <h1 style={{ marginBottom: '16px' }}>Order Confirmed!</h1>
        <p style={{ color: 'var(--amz-text-light)', marginBottom: '8px', fontSize: '16px' }}>
          Thank you for your purchase. Your order has been placed successfully.
        </p>
        <div style={{ 
          background: 'var(--surface-soft)', 
          padding: '16px', 
          borderRadius: '12px', 
          marginTop: '24px',
          marginBottom: '32px'
        }}>
          <p style={{ fontSize: '14px', color: 'var(--amz-text-light)' }}>Order ID</p>
          <p style={{ fontSize: '24px', fontWeight: 'bold' }}>#{id}</p>
        </div>
        
        <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
          <Link to="/orders" className="btn btn-secondary">
            View Order History
          </Link>
          <Link to="/" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
