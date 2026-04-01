/* This file lets a seller add, edit, and delete products in their catalog. */
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';

const CATEGORY_OPTIONS = ['Electronics', 'Fashion', 'Stationery'];

// This method formats a price value for the table.
function formatPrice(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);
}

// This method counts how many products are currently in stock.
function countInStockProducts(products) {
  let inStockCount = 0;

  for (let index = 0; index < products.length; index += 1) {
    if (products[index].stock > 0) {
      inStockCount = inStockCount + 1;
    }
  }

  return inStockCount;
}

// This method counts how many products are currently out of stock.
function countOutOfStockProducts(products) {
  let outOfStockCount = 0;

  for (let index = 0; index < products.length; index += 1) {
    if (products[index].stock <= 0) {
      outOfStockCount = outOfStockCount + 1;
    }
  }

  return outOfStockCount;
}

// This method renders the seller dashboard page.
export default function SellerDashboard() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [editingProductId, setEditingProductId] = useState('');
  const [newProductName, setNewProductName] = useState('');
  const [newProductCategory, setNewProductCategory] = useState(CATEGORY_OPTIONS[0]);
  const [newProductDescription, setNewProductDescription] = useState('');
  const [newProductPrice, setNewProductPrice] = useState('');
  const [newProductStock, setNewProductStock] = useState('');
  const [newProductImageUrl, setNewProductImageUrl] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // This method loads the seller catalog when the page opens.
  useEffect(() => {
    loadMyProducts();
  }, []);

  // This method asks the backend for the seller product list.
  const loadMyProducts = async () => {
    try {
      const response = await api.getMyProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to load seller products', error);
      setStatusMessage('Could not load your catalog right now.');
    }
  };

  // This method clears the product form.
  const clearForm = () => {
    setEditingProductId('');
    setNewProductName('');
    setNewProductCategory(CATEGORY_OPTIONS[0]);
    setNewProductDescription('');
    setNewProductPrice('');
    setNewProductStock('');
    setNewProductImageUrl('');
  };

  // This method fills the form with the selected product details.
  const startEditProduct = (product) => {
    setEditingProductId(String(product.id));
    setNewProductName(product.name);
    setNewProductCategory(product.category);
    setNewProductDescription(product.description || '');
    setNewProductPrice(String(product.price || ''));
    setNewProductStock(String(product.stock || 0));
    setNewProductImageUrl(product.imageUrl || '');
    setStatusMessage('Editing product #' + product.id);
  };

  // This method builds the product data sent to the backend.
  const buildProductData = () => {
    return {
      name: newProductName,
      category: newProductCategory,
      description: newProductDescription,
      price: Number(newProductPrice),
      stock: Number(newProductStock || 0),
      imageUrl: newProductImageUrl,
    };
  };

  // This method saves a new product or updates an existing one.
  const handleSaveProduct = async (event) => {
    event.preventDefault();

    const productData = buildProductData();

    try {
      if (editingProductId) {
        await api.updateProduct(editingProductId, productData);
        setStatusMessage('Product updated successfully.');
      } else {
        await api.addProduct(productData);
        setStatusMessage('Product created successfully.');
      }

      clearForm();
      loadMyProducts();
    } catch (error) {
      console.error('Failed to save product', error);
      setStatusMessage('Could not save the product.');
    }
  };

  // This method deletes one product from the seller catalog.
  const handleDeleteProduct = async (productId) => {
    try {
      await api.deleteProduct(productId);

      if (editingProductId === String(productId)) {
        clearForm();
      }

      setStatusMessage('Product deleted successfully.');
      loadMyProducts();
    } catch (error) {
      console.error('Failed to delete product', error);
      setStatusMessage('Could not delete the product.');
    }
  };

  const inStockCount = countInStockProducts(products);
  const outOfStockCount = countOutOfStockProducts(products);

  return (
    <div style={{ display: 'grid', gap: '24px' }}>
      <div className="card">
        <h1>Seller Dashboard</h1>
        <p style={{ marginTop: '10px', color: 'var(--amz-text-light)' }}>
          Signed in as {user?.name || user?.email}. Use this page to manage products that appear in the customer marketplace.
        </p>

        <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginTop: '20px' }}>
          <div style={{ padding: '18px', borderRadius: '20px', background: 'var(--surface-soft)' }}>
            <p className="input-label">Total Products</p>
            <h3>{products.length}</h3>
          </div>
          <div style={{ padding: '18px', borderRadius: '20px', background: 'var(--surface-soft)' }}>
            <p className="input-label">In Stock</p>
            <h3>{inStockCount}</h3>
          </div>
          <div style={{ padding: '18px', borderRadius: '20px', background: 'var(--surface-soft)' }}>
            <p className="input-label">Out of Stock</p>
            <h3>{outOfStockCount}</h3>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>{editingProductId ? 'Edit Product' : 'Add New Product'}</h2>
        <p style={{ marginTop: '8px', color: 'var(--amz-text-light)' }}>
          Add, edit, or delete items from one place. You can also update your product stock here.
        </p>

        <form onSubmit={handleSaveProduct} style={{ display: 'grid', gap: '16px', marginTop: '20px' }}>
          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Product Name</label>
            <input
              type="text"
              className="input-field"
              required
              value={newProductName}
              onChange={(event) => setNewProductName(event.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gap: '16px', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label">Category</label>
              <select
                className="input-field"
                value={newProductCategory}
                onChange={(event) => setNewProductCategory(event.target.value)}
              >
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
            </div>

            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label">Price</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input-field"
                required
                value={newProductPrice}
                onChange={(event) => setNewProductPrice(event.target.value)}
              />
            </div>

            <div className="input-group" style={{ margin: 0 }}>
              <label className="input-label">Opening Stock</label>
              <input
                type="number"
                min="0"
                className="input-field"
                required
                value={newProductStock}
                onChange={(event) => setNewProductStock(event.target.value)}
              />
            </div>
          </div>

          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Image URL</label>
            <input
              type="url"
              className="input-field"
              placeholder="https://..."
              value={newProductImageUrl}
              onChange={(event) => setNewProductImageUrl(event.target.value)}
            />
          </div>

          <div className="input-group" style={{ margin: 0 }}>
            <label className="input-label">Description</label>
            <textarea
              className="input-field"
              rows="4"
              required
              value={newProductDescription}
              onChange={(event) => setNewProductDescription(event.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button type="submit" className="btn btn-primary">
              {editingProductId ? 'Update Product' : 'Save Product'}
            </button>

            {editingProductId && (
              <button type="button" className="btn btn-secondary" onClick={clearForm}>
                Cancel Edit
              </button>
            )}
          </div>

          {statusMessage && (
            <p style={{ color: 'var(--amz-text-light)' }}>{statusMessage}</p>
          )}
        </form>
      </div>

      <div className="card">
        <h2>Manage Products</h2>
        <p style={{ marginTop: '8px', color: 'var(--amz-text-light)' }}>
          Review your catalog below and use the action buttons to edit or delete items.
        </p>

        <div style={{ display: 'grid', gap: '16px', marginTop: '20px' }}>
          {products.length === 0 ? (
            <p style={{ color: 'var(--amz-text-light)' }}>No products added yet.</p>
          ) : (
            products.map((product) => (
              <div
                key={product.id}
                style={{
                  display: 'grid',
                  gap: '14px',
                  gridTemplateColumns: '120px 1fr auto',
                  padding: '18px',
                  borderRadius: '20px',
                  background: 'var(--surface-soft)',
                  border: '1px solid rgba(201, 173, 153, 0.2)',
                }}
              >
                <div
                  style={{
                    height: '120px',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    background: 'rgba(241, 100, 54, 0.08)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{ fontWeight: 800, color: 'var(--amz-link)' }}>
                      {product.name[0]}
                    </span>
                  )}
                </div>

                <div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    <h3>{product.name}</h3>
                    <span className="badge badge-success">{product.category}</span>
                  </div>
                  <p style={{ marginTop: '10px', color: 'var(--amz-text-light)' }}>{product.description}</p>
                  <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '14px', color: 'var(--amz-text-light)' }}>
                    <span>Price: {formatPrice(product.price)}</span>
                    <span>Stock: {product.stock}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-secondary" onClick={() => startEditProduct(product)}>
                    Edit
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => handleDeleteProduct(product.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
