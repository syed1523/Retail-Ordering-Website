import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Layouts
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';

// Customer Pages
import Home from './pages/customer/Home';
import Products from './pages/customer/Products';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import Orders from './pages/customer/Orders';
import Login from './pages/customer/Auth/Login';
import Register from './pages/customer/Auth/Register';
import Profile from './pages/customer/Profile';
import Payment from './pages/customer/Payment';
import OrderConfirmation from './pages/customer/OrderConfirmation';
import CustomerDashboard from './pages/customer/Dashboard';

// Seller Pages
import SellerLogin from './pages/seller/Login';
import SellerRegister from './pages/seller/Register';
import SellerDashboard from './pages/seller/Dashboard';

// Admin Pages
import AdminLogin from './pages/admin/Login';
import AdminDashboard from './pages/admin/Dashboard';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    if (allowedRoles.includes('seller')) return <Navigate to="/seller-login" />;
    if (allowedRoles.includes('admin')) return <Navigate to="/admin-login" />;
    return <Navigate to="/login" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <div>Unauthorized access.</div>;
  }

  return children;
};

// Wrapper for Customer Pages showing Navbar and Footer
const CustomerLayout = ({ children }) => (
  <>
    <Navbar />
    <div className="page-container">
      {children}
    </div>
    <div style={{ padding: '20px', textAlign: 'center', backgroundColor: 'var(--amz-white)', borderTop: '1px solid var(--amz-border)', fontSize: '13px' }}>
      <p style={{ color: 'var(--amz-text-light)' }}>Employee Access Portals:</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '8px' }}>
        <a href="/seller-login" style={{ color: 'var(--amz-link)', textDecoration: 'none' }}>Seller Login</a>
        <a href="/admin-login" style={{ color: 'var(--amz-link)', textDecoration: 'none' }}>Inventory Admin Login</a>
      </div>
    </div>
  </>
);

// Wrapper for Dashboard Pages showing Sidebar
const DashboardLayout = ({ children, role }) => (
  <>
    <Navbar />
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>
      <Sidebar role={role} />
      <div style={{ flex: 1, padding: '24px', backgroundColor: 'var(--amz-bg)' }}>
        {children}
      </div>
    </div>
  </>
);

function AppRoutes() {
  return (
    <Router>
      <Routes>
        {/* Public / Customer Routes */}
        <Route path="/" element={<CustomerLayout><Home /></CustomerLayout>} />
        <Route path="/login" element={<CustomerLayout><Login /></CustomerLayout>} />
        <Route path="/register" element={<CustomerLayout><Register /></CustomerLayout>} />
        <Route path="/products" element={<CustomerLayout><Products /></CustomerLayout>} />
        
        {/* Protected Customer Routes */}
        <Route path="/cart" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout><Cart /></CustomerLayout>
          </ProtectedRoute>
        } />
        <Route path="/checkout" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout><Checkout /></CustomerLayout>
          </ProtectedRoute>
        } />
        <Route path="/orders" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout><Orders /></CustomerLayout>
          </ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout><Profile /></CustomerLayout>
          </ProtectedRoute>
        } />
        <Route path="/payment" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout><Payment /></CustomerLayout>
          </ProtectedRoute>
        } />
        <Route path="/order-confirmation/:id" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout><OrderConfirmation /></CustomerLayout>
          </ProtectedRoute>
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute allowedRoles={['customer']}>
            <CustomerLayout><CustomerDashboard /></CustomerLayout>
          </ProtectedRoute>
        } />

        {/* Seller Routes */}
        <Route path="/seller-login" element={<CustomerLayout><SellerLogin /></CustomerLayout>} />
        <Route path="/seller-register" element={<CustomerLayout><SellerRegister /></CustomerLayout>} />
        <Route path="/seller/dashboard" element={
          <ProtectedRoute allowedRoles={['seller']}>
            <DashboardLayout role="seller">
              <SellerDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />

        {/* Inventory Admin Routes */}
        <Route path="/admin-login" element={<CustomerLayout><AdminLogin /></CustomerLayout>} />
        <Route path="/admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout role="admin">
              <AdminDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
