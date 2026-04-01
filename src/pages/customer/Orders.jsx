/* This file loads and shows the signed-in customer's order history. */
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

// This method formats a price value for the UI.
function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);
}

// This method renders the order history page.
export default function Orders() {
  const { user } = useAuth();
  const [orderList, setOrderList] = useState([]);
  const [statusMessage, setStatusMessage] = useState('');

  // This method loads the customer order history when the page opens.
  useEffect(() => {
    fetchMyOrders();
  }, [user?.id]);

  // This method asks the backend for the current user's orders.
  const fetchMyOrders = async () => {
    if (!user?.id) {
      return;
    }

    try {
      const response = await api.getOrders(user.id);
      setOrderList(response.data);
    } catch (error) {
      console.error('Failed to fetch orders', error);
      setStatusMessage('Could not load your orders right now.');
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Your Orders</h1>
        <p style={{ marginTop: '8px', color: 'var(--amz-text-light)' }}>
          This page loads orders using the logged-in customer id from auth context.
        </p>

        <div style={{ display: 'grid', gap: '16px', marginTop: '24px' }}>
          {statusMessage && <p style={{ color: 'var(--amz-danger)' }}>{statusMessage}</p>}

          {orderList.length === 0 ? (
            <p style={{ color: 'var(--amz-text-light)' }}>You have not placed any orders yet.</p>
          ) : (
            orderList.map((order) => (
              <div key={order.id} style={{ padding: '20px', borderRadius: '20px', background: 'var(--surface-soft)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  <div>
                    <p className="input-label">ORDER ID</p>
                    <p>{order.id}</p>
                  </div>
                  <div>
                    <p className="input-label">STATUS</p>
                    <p>{order.status}</p>
                  </div>
                  <div>
                    <p className="input-label">TOTAL</p>
                    <p>{formatPrice(order.totalPrice)}</p>
                  </div>
                </div>

                <div style={{ marginTop: '16px', color: 'var(--amz-text-light)' }}>
                  <p>Placed on: {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'Not available'}</p>
                  <p style={{ marginTop: '6px' }}>Shipping address: {order.shippingAddress}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
