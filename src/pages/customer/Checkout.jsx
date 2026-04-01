/* This file places an order using the real cart and backend order API. */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { getCartSubtotal, readCart } from '../../utils/cart';

// This method formats a price value for the UI.
function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);
}

// This method renders the checkout page.
export default function Checkout() {
  const { user } = useAuth();
  const [shippingAddress, setShippingAddress] = useState(user?.address || '');
  const [statusMessage, setStatusMessage] = useState('');
  const navigate = useNavigate();
  const cartItems = readCart();
  const subtotal = getCartSubtotal();

  // This method proceeds to the payment page.
  const handleProceedToPayment = (event) => {
    event.preventDefault();

    const orderItems = [];

    for (let index = 0; index < cartItems.length; index += 1) {
      const currentItem = cartItems[index];
      orderItems.push({
        productId: currentItem.id,
        quantity: currentItem.quantity,
      });
    }

    const orderData = {
      userId: user?.id,
      shippingAddress,
      items: orderItems,
    };

    navigate('/payment', { state: { orderData, subtotal } });
  };

  return (
    <div className="container" style={{ maxWidth: '760px' }}>
      <div className="card">
        <h1>Checkout</h1>
        <p style={{ marginTop: '8px', color: 'var(--amz-text-light)' }}>
          This page converts the current cart into a backend order request.
        </p>

        {cartItems.length === 0 ? (
          <p style={{ marginTop: '18px', color: 'var(--amz-text-light)' }}>Your cart is empty.</p>
        ) : (
          <form onSubmit={handleProceedToPayment} style={{ display: 'grid', gap: '20px', marginTop: '24px' }}>
            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label">Delivery Location / Shipping Address</label>
              <textarea
                className="input-field"
                rows="4"
                required
                value={shippingAddress}
                onChange={(event) => setShippingAddress(event.target.value)}
                placeholder="Enter the full delivery address"
              />
            </div>

            <div style={{ display: 'grid', gap: '14px', padding: '20px', borderRadius: '20px', background: 'var(--surface-soft)' }}>
              <h3>Order Summary</h3>
              {cartItems.map((item) => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
                  <span>{item.name} x {item.quantity}</span>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', paddingTop: '12px', borderTop: '1px solid var(--amz-border)' }}>
                <span>Total</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              Proceed to Payment
            </button>

            {statusMessage && <p style={{ color: 'var(--amz-danger)' }}>{statusMessage}</p>}
          </form>
        )}
      </div>
    </div>
  );
}
