import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { ShoppingBag, CreditCard, User, Clock, Settings, Package, Truck, Activity } from 'lucide-react';
import './Dashboard.css';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        if (user?.id) {
          // Both calls use Axios under the hood in api.js
          const [profileRes, ordersRes] = await Promise.all([
            api.getUserProfile(user.id).catch(() => ({ data: null })),
            api.getOrders(user.id).catch(() => ({ data: [] }))
          ]);
          setProfile(profileRes.data);
          setOrders(ordersRes.data || []);
        }
      } catch (err) {
        console.error("Error fetching dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <Activity className="spinner" size={40} />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const recentOrders = orders.slice(0, 3);
  const totalSpent = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  return (
    <div className="customer-dashboard">
      <div className="dashboard-header">
        <h1>Welcome Back, {profile?.firstName || user?.name || 'Customer'}!</h1>
        <p>Manage your orders, profile, and account settings from your personal dashboard.</p>
      </div>

      <div className="dashboard-stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><ShoppingBag size={24} /></div>
          <div className="stat-content">
            <h3>Total Orders</h3>
            <p className="stat-value">{orders.length}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><CreditCard size={24} /></div>
          <div className="stat-content">
            <h3>Total Spent</h3>
            <p className="stat-value">${totalSpent.toFixed(2)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Clock size={24} /></div>
          <div className="stat-content">
            <h3>Member Since</h3>
            <p className="stat-value">{new Date(user?.createdAt || Date.now()).toLocaleDateString()}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-main-content">
        <div className="dashboard-section recent-orders">
          <div className="section-header">
            <h2><Package size={20} /> Recent Orders</h2>
            <Link to="/orders" className="view-all-link">View All</Link>
          </div>
          {recentOrders.length > 0 ? (
            <div className="order-list">
              {recentOrders.map((order) => (
                <div key={order.id} className="order-item">
                  <div className="order-info">
                    <strong>Order #{order.id}</strong>
                    <span>{new Date(order.orderDate).toLocaleDateString()}</span>
                  </div>
                  <div className="order-status">
                    <span className={`status-badge ${order.status?.toLowerCase()}`}>
                      {order.status || 'PROCESSING'}
                    </span>
                  </div>
                  <div className="order-total">
                    ${parseFloat(order.totalAmount || 0).toFixed(2)}
                  </div>
                  <div className="order-action">
                    <Link to={`/order-confirmation/${order.id}`} className="btn-secondary btn-sm">
                      Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <Truck size={40} />
              <p>You haven't placed any orders yet.</p>
              <Link to="/products" className="btn btn-primary">Start Shopping</Link>
            </div>
          )}
        </div>

        <div className="dashboard-quick-links">
          <h2><Settings size={20} /> Account Actions</h2>
          <div className="links-grid">
            <Link to="/profile" className="quick-link-card">
              <User size={24} />
              <div>
                <h3>Edit Profile</h3>
                <p>Update your personal info and addresses</p>
              </div>
            </Link>
            <Link to="/cart" className="quick-link-card">
              <ShoppingBag size={24} />
              <div>
                <h3>View Cart</h3>
                <p>Ready to checkout?</p>
              </div>
            </Link>
            <Link to="/orders" className="quick-link-card">
              <Package size={24} />
              <div>
                <h3>Order History</h3>
                <p>Track packages and view past purchases</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
