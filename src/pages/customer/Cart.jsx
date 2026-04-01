/* This file displays the real shopping cart stored in local storage. */
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCartSubtotal, readCart, removeCartItem, updateCartQuantity } from '../../utils/cart';
import { useAuth } from '../../contexts/AuthContext';

// This method formats a price value for the UI.
function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);
}

// This method builds the quantity choices for one cart item.
function buildQuantityOptions(item) {
  const optionList = [];
  let maxQuantity = item.quantity;

  if (item.stock && item.stock > item.quantity) {
    maxQuantity = item.stock;
  }

  for (let value = 1; value <= maxQuantity; value += 1) {
    optionList.push(value);
  }

  return optionList;
}

// This method renders the shopping cart page.
export default function Cart() {
  const [cartItems, setCartItems] = useState([]);
  const navigate = useNavigate();
  const { user } = useAuth();

  // This method loads the latest cart state when the page opens.
  useEffect(() => {
    loadCart();
    window.addEventListener('cart-updated', loadCart);

    return () => {
      window.removeEventListener('cart-updated', loadCart);
    };
  }, []);

  // This method reads the cart from local storage.
  const loadCart = () => {
    const savedCart = readCart();
    setCartItems(savedCart);
  };

  // This method changes the quantity for one item.
  const handleQuantityChange = (productId, quantityValue) => {
    updateCartQuantity(productId, Number(quantityValue));
    loadCart();
  };

  // This method removes one item from the cart.
  const handleDeleteItem = (productId) => {
    removeCartItem(productId);
    loadCart();
  };

  // This method sends the customer to checkout.
  const handleProceedToCheckout = () => {
    navigate('/checkout');
  };

  const subtotal = getCartSubtotal();

  return (
    <div className="container" style={{ display: 'grid', gap: '24px', gridTemplateColumns: 'minmax(0, 1fr) 320px' }}>
      <div className="card">
        <h1>Shopping Cart</h1>
        <p style={{ marginTop: '8px', color: 'var(--amz-text-light)' }}>
          This page reads the same cart data used by the product listing and navbar counter.
        </p>

        <div style={{ display: 'grid', gap: '18px', marginTop: '24px' }}>
          {cartItems.length === 0 ? (
            <p style={{ color: 'var(--amz-text-light)' }}>Your cart is empty.</p>
          ) : (
            cartItems.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'grid',
                  gap: '16px',
                  gridTemplateColumns: '120px minmax(0, 1fr) auto',
                  paddingBottom: '18px',
                  borderBottom: '1px solid var(--amz-border)',
                }}
              >
                <div
                  style={{
                    height: '120px',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    background: 'rgba(241, 100, 54, 0.08)',
                  }}
                >
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : null}
                </div>

                <div>
                  <h3>{item.name}</h3>
                  <p style={{ marginTop: '6px', color: 'var(--amz-text-light)' }}>{item.category}</p>
                  <p style={{ marginTop: '10px', color: item.stock > 0 ? 'var(--amz-success)' : 'var(--amz-danger)' }}>
                    {item.stock > 0 
                      ? (user?.role === 'admin' || user?.role === 'seller' ? `${item.stock} in stock` : 'In stock') 
                      : 'Out of stock'}
                  </p>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '14px', flexWrap: 'wrap' }}>
                    <select
                      value={item.quantity}
                      className="input-field"
                      style={{ width: '90px', padding: '10px 12px' }}
                      onChange={(event) => handleQuantityChange(item.id, event.target.value)}
                    >
                      {buildQuantityOptions(item).map((value) => (
                        <option key={value} value={value}>{value}</option>
                      ))}
                    </select>
                    <button type="button" onClick={() => handleDeleteItem(item.id)} style={{ color: 'var(--amz-link)', fontWeight: 700 }}>
                      Remove
                    </button>
                  </div>
                </div>

                <div style={{ fontWeight: 800, fontSize: '20px' }}>
                  {formatPrice(item.price * item.quantity)}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card" style={{ height: 'fit-content' }}>
        <h3>Summary</h3>
        <p style={{ marginTop: '10px', color: 'var(--amz-text-light)' }}>
          {cartItems.length} product{cartItems.length === 1 ? '' : 's'} in cart
        </p>
        <h2 style={{ marginTop: '18px' }}>{formatPrice(subtotal)}</h2>
        <button
          type="button"
          className="btn btn-primary btn-block"
          style={{ marginTop: '20px' }}
          onClick={handleProceedToCheckout}
          disabled={cartItems.length === 0}
        >
          Proceed to checkout
        </button>
      </div>
    </div>
  );
}
