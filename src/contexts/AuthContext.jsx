// This file stores the logged-in user in React context.
import React, { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

// This method converts backend role names into simple frontend role names.
export function normalizeRole(role) {
  if (!role) {
    return null;
  }

  const upperRole = role.toUpperCase();

  if (upperRole === 'SELLER_ADMIN' || upperRole === 'SELLER') {
    return 'seller';
  }

  if (upperRole === 'INVENTORY_ADMIN' || upperRole === 'ADMIN') {
    return 'admin';
  }

  if (upperRole === 'CUSTOMER') {
    return 'customer';
  }

  return role.toLowerCase();
}

// This method prepares a user object before saving it to state.
function buildUserState(userData) {
  if (!userData) {
    return null;
  }

  return {
    ...userData,
    role: normalizeRole(userData.role),
    rawRole: userData.rawRole || userData.role,
  };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // This method loads the saved user when the app starts.
  useEffect(() => {
    const storedUser = localStorage.getItem('ecommerce_user');

    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(buildUserState(parsedUser));
    }

    setLoading(false);
  }, []);

  // This method stores the user after a successful login.
  const login = (userData) => {
    const savedUser = buildUserState(userData);
    setUser(savedUser);
    localStorage.setItem('ecommerce_user', JSON.stringify(savedUser));
  };

  // This method clears the current user from state and storage.
  const logout = () => {
    setUser(null);
    localStorage.removeItem('ecommerce_user');
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

// This method gives components easy access to the auth context.
export const useAuth = () => useContext(AuthContext);
