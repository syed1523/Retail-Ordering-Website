// This file shows the top navigation bar for the customer pages.
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Search, ShieldCheck, ShoppingCart, Store, User } from 'lucide-react';
import { normalizeRole, useAuth } from '../../contexts/AuthContext';
import { getCartCount } from '../../utils/cart';
import './Navbar.css';

const ROLE_LABELS = {
  customer: 'Customer',
  seller: 'Seller',
  admin: 'Admin',
};

// This method renders the top navigation bar.
export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  // This method copies the search text from the current URL into the input box.
  useEffect(() => {
    const queryParams = new URLSearchParams(location.search);
    const currentSearch = queryParams.get('search') || '';
    setSearchQuery(currentSearch);
  }, [location.search]);

  // This method refreshes the cart count when the cart changes.
  useEffect(() => {
    syncCartCount();

    window.addEventListener('storage', syncCartCount);
    window.addEventListener('cart-updated', syncCartCount);
    
    return () => {
      window.removeEventListener('storage', syncCartCount);
      window.removeEventListener('cart-updated', syncCartCount);
    };
  }, []);

  // This method updates the cart count from local storage.
  const syncCartCount = () => {
    const currentCount = getCartCount();
    setCartCount(currentCount);
  };

  // This method logs out the current user.
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // This method sends the navbar search text to the products page.
  const handleSearch = (event) => {
    event.preventDefault();
    const queryParams = new URLSearchParams();

    if (searchQuery.trim()) {
      queryParams.set('search', searchQuery.trim());
    }

    navigate({
      pathname: '/products',
      search: queryParams.toString() ? `?${queryParams.toString()}` : '',
    });
  };

  // This method returns a simple role label for the current user.
  const getUserRoleLabel = () => {
    const normalizedRole = normalizeRole(user?.role || user?.rawRole);
    return ROLE_LABELS[normalizedRole] || 'Account';
  };

  return (
    <header className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand-row">
          <Link to="/" className="navbar-logo">
            <span className="navbar-logo-mark">C</span>
            <div>
              <strong>Cartify</strong>
              <small>seller-connected shopping</small>
            </div>
          </Link>

          <div className="navbar-shortcuts">
            <Link to="/products">Browse catalog</Link>
            <Link to="/seller-login"><Store size={14} /> Seller</Link>
            <Link to="/admin-login"><ShieldCheck size={14} /> Admin</Link>
          </div>
        </div>

        <div className="navbar-main-row">
          <form className="navbar-search" onSubmit={handleSearch}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search products, categories, or sellers"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <button type="submit" className="btn btn-primary">Search</button>
          </form>

          <div className="navbar-actions">
            {isAuthenticated ? (
              <div className="navbar-account">
                <Link to="/dashboard" className="navbar-account-icon" style={{ color: 'inherit', textDecoration: 'none' }}>
                  <User size={18} />
                </Link>
                <Link to="/dashboard" className="navbar-account-copy" style={{ color: 'inherit', textDecoration: 'none' }}>
                  <span>{getUserRoleLabel()}</span>
                  <strong>{user?.name || user?.email}</strong>
                </Link>
                
                <Link to="/orders" className="navbar-auth-link" style={{ marginLeft: '10px' }}>
                  <span>Returns</span>
                  <strong>& Orders</strong>
                </Link>

                <button type="button" className="navbar-logout" onClick={handleLogout} title="Sign Out" style={{ marginLeft: '10px' }}>
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <Link to="/login" className="navbar-auth-link">
                <User size={18} />
                <span>Sign in</span>
              </Link>
            )}

            <Link to="/cart" className="navbar-cart">
              <ShoppingCart size={20} />
              <div>
                <span>Cart</span>
                <strong>{cartCount} item{cartCount === 1 ? '' : 's'}</strong>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
