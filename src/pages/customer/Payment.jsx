import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { clearCart } from '../../utils/cart';

function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);
}

export default function Payment() {
  const [statusMessage, setStatusMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const prevData = location.state;
  const orderData = prevData?.orderData;
  const subtotal = prevData?.subtotal;

  // Make sure we have the required data, otherwise redirect to checkout
  if (!orderData) {
    navigate('/checkout');
    return null;
  }

  const handlePay = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setStatusMessage('Processing payment securely...');

    // Fake delay
    setTimeout(async () => {
      try {
        const response = await api.placeOrder(orderData);
        clearCart();
        navigate(`/order-confirmation/${response.data.id}`);
      } catch (error) {
        console.error('Failed to place order', error);
        setStatusMessage('Payment failed or order could not be placed. Check stock and try again.');
        setIsProcessing(false);
      }
    }, 2000);
  };

  return (
    <div className="container" style={{ maxWidth: '500px', margin: '40px auto' }}>
      <div className="card">
        <h1 style={{ marginBottom: '8px' }}>Payment</h1>
        <p style={{ color: 'var(--amz-text-light)' }}>
          Please complete your payment of <strong>{formatPrice(subtotal)}</strong> to finalize the order.
        </p>

        <form onSubmit={handlePay} style={{ display: 'grid', gap: '20px', marginTop: '24px' }}>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Card Number</label>
            <input
              type="text"
              className="input-field"
              required
              placeholder="xxxx-xxxx-xxxx-xxxx"
              defaultValue="1234-5678-9012-3456"
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label">Expiry (MM/YY)</label>
              <input type="text" className="input-field" required placeholder="12/26" defaultValue="12/26"/>
            </div>
            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label">CVV</label>
              <input type="password" className="input-field" required placeholder="***" defaultValue="123"/>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={isProcessing}>
            {isProcessing ? 'Processing...' : `Pay ${formatPrice(subtotal)}`}
          </button>
          
          {statusMessage && (
            <p style={{ textAlign: 'center', marginTop: '12px', color: statusMessage.includes('failed') ? 'var(--amz-danger)' : 'var(--amz-success)' }}>
              {statusMessage}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
