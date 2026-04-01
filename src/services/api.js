// This file handles all API communications with the Spring Boot backend
import axios from 'axios';

const apiInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8081/api'
});

// Automatically inject JWT tokens into every request if the user is logged in
apiInstance.interceptors.request.use((config) => {
  const userStr = localStorage.getItem('ecommerce_user');
  if (userStr) {
    const user = JSON.parse(userStr);
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
  }
  return config;
});

export const api = {
  // === Auth Endpoints ===
  registerCustomer: (data) => apiInstance.post('/auth/register', data),
  registerSeller: (data) => apiInstance.post('/auth/register-seller', data),
  login: (data) => apiInstance.post('/auth/login', data),

  // === Product Endpoints ===
  // Reads the public product list.
  getProducts: (params = {}) => apiInstance.get('/products', { params }),
  // Reads only the logged-in seller product list.
  getMyProducts: () => apiInstance.get('/products/mine'),
  // Creates a new product for the logged-in seller.
  addProduct: (product) => apiInstance.post('/products', product),
  // Updates one product for the logged-in seller.
  updateProduct: (id, product) => apiInstance.put(`/products/${id}`, product),
  // Deletes one product by id.
  deleteProduct: (id) => apiInstance.delete(`/products/${id}`),

  // === Inventory Endpoints ===
  getInventory: () => apiInstance.get('/inventory'),
  updateStock: (productId, quantity) => apiInstance.put(`/inventory/${productId}?quantity=${quantity}`),

  // === Order Endpoints ===
  // Places a new order.
  placeOrder: (orderData) => apiInstance.post('/orders', orderData),
  // Loads orders for one user.
  getOrders: (userId) => apiInstance.get(`/orders?userId=${userId}`),

  // === User Endpoints ===
  // Get user profile
  getUserProfile: (userId) => apiInstance.get(`/users/${userId}`),
  // Update user profile
  updateProfile: (userId, data) => apiInstance.put(`/users/${userId}/profile`, data)
};
