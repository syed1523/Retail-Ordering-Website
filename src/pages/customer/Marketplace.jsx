// This file shows the connected customer marketplace page.
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, PackageCheck, Phone, Store, Tag } from 'lucide-react';
import { api } from '../../services/api';
import { addCartItem } from '../../utils/cart';
import { useAuth } from '../../contexts/AuthContext';
import './Marketplace.css';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured first' },
  { value: 'price-low', label: 'Price: low to high' },
  { value: 'price-high', label: 'Price: high to low' },
  { value: 'stock', label: 'Stock available' },
];

// This method formats price values for the UI.
function formatCurrency(value) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value || 0);
}

// This method chooses the best seller label for a product.
function getSellerLabel(product) {
  if (product.sellerName) {
    return product.sellerName;
  }

  if (product.sellerEmail) {
    return product.sellerEmail;
  }

  return `Seller ${product.sellerId}`;
}

// This method reads one query value from the current URL.
function getFilterValue(locationSearch, key, fallbackValue) {
  const queryParams = new URLSearchParams(locationSearch);
  const foundValue = queryParams.get(key);

  if (!foundValue) {
    return fallbackValue;
  }

  return foundValue;
}

// This method builds the category list with product counts.
function buildCategoryList(products) {
  const categoryList = [{ name: 'All', count: products.length }];

  for (let index = 0; index < products.length; index += 1) {
    const currentProduct = products[index];
    const currentCategory = currentProduct.category || 'Uncategorized';
    let foundCategory = null;

    for (let categoryIndex = 0; categoryIndex < categoryList.length; categoryIndex += 1) {
      if (categoryList[categoryIndex].name === currentCategory) {
        foundCategory = categoryList[categoryIndex];
      }
    }

    if (foundCategory) {
      foundCategory.count = foundCategory.count + 1;
    } else {
      categoryList.push({ name: currentCategory, count: 1 });
    }
  }

  for (let leftIndex = 1; leftIndex < categoryList.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < categoryList.length; rightIndex += 1) {
      const leftItem = categoryList[leftIndex];
      const rightItem = categoryList[rightIndex];
      const shouldSwapByCount = rightItem.count > leftItem.count;
      const shouldSwapByName = rightItem.count === leftItem.count && rightItem.name < leftItem.name;

      if (shouldSwapByCount || shouldSwapByName) {
        categoryList[leftIndex] = rightItem;
        categoryList[rightIndex] = leftItem;
      }
    }
  }

  return categoryList;
}

// This method builds the seller list with product counts.
function buildSellerList(products) {
  const sellerList = [{ name: 'All', count: products.length, email: '', phone: '' }];

  for (let index = 0; index < products.length; index += 1) {
    const currentProduct = products[index];
    const sellerName = getSellerLabel(currentProduct);
    let foundSeller = null;

    for (let sellerIndex = 0; sellerIndex < sellerList.length; sellerIndex += 1) {
      if (sellerList[sellerIndex].name === sellerName) {
        foundSeller = sellerList[sellerIndex];
      }
    }

    if (foundSeller) {
      foundSeller.count = foundSeller.count + 1;
      if (!foundSeller.email && currentProduct.sellerEmail) {
        foundSeller.email = currentProduct.sellerEmail;
      }
      if (!foundSeller.phone && currentProduct.sellerPhone) {
        foundSeller.phone = currentProduct.sellerPhone;
      }
    } else {
      sellerList.push({
        name: sellerName,
        count: 1,
        email: currentProduct.sellerEmail || '',
        phone: currentProduct.sellerPhone || '',
      });
    }
  }

  for (let leftIndex = 1; leftIndex < sellerList.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < sellerList.length; rightIndex += 1) {
      const leftItem = sellerList[leftIndex];
      const rightItem = sellerList[rightIndex];
      const shouldSwapByCount = rightItem.count > leftItem.count;
      const shouldSwapByName = rightItem.count === leftItem.count && rightItem.name < leftItem.name;

      if (shouldSwapByCount || shouldSwapByName) {
        sellerList[leftIndex] = rightItem;
        sellerList[rightIndex] = leftItem;
      }
    }
  }

  return sellerList;
}

// This method checks whether the search text matches a product.
function hasSearchMatch(product, searchValue) {
  const normalizedSearch = searchValue.trim().toLowerCase();

  if (!normalizedSearch) {
    return true;
  }

  const searchableFields = [
    product.name,
    product.category,
    product.description,
    product.sellerName,
    product.sellerEmail,
  ];

  for (let index = 0; index < searchableFields.length; index += 1) {
    const currentValue = searchableFields[index];

    if (currentValue && currentValue.toLowerCase().includes(normalizedSearch)) {
      return true;
    }
  }

  return false;
}

// This method returns the filtered and sorted product list.
function buildFilteredProducts(products, selectedCategory, selectedSeller, inStockOnly, searchValue, selectedSort) {
  const filteredProducts = [];

  for (let index = 0; index < products.length; index += 1) {
    const currentProduct = products[index];
    const matchesCategory = selectedCategory === 'All' || currentProduct.category === selectedCategory;
    const matchesSeller = selectedSeller === 'All' || getSellerLabel(currentProduct) === selectedSeller;
    const matchesStock = !inStockOnly || (currentProduct.stock || 0) > 0;
    const matchesSearch = hasSearchMatch(currentProduct, searchValue);

    if (matchesCategory && matchesSeller && matchesStock && matchesSearch) {
      filteredProducts.push(currentProduct);
    }
  }

  for (let leftIndex = 0; leftIndex < filteredProducts.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < filteredProducts.length; rightIndex += 1) {
      const leftProduct = filteredProducts[leftIndex];
      const rightProduct = filteredProducts[rightIndex];
      let shouldSwap = false;

      if (selectedSort === 'price-low') {
        shouldSwap = rightProduct.price < leftProduct.price;
      } else if (selectedSort === 'price-high') {
        shouldSwap = rightProduct.price > leftProduct.price;
      } else if (selectedSort === 'stock') {
        shouldSwap = (rightProduct.stock || 0) > (leftProduct.stock || 0);
      } else {
        shouldSwap = rightProduct.id > leftProduct.id;
      }

      if (shouldSwap) {
        filteredProducts[leftIndex] = rightProduct;
        filteredProducts[rightIndex] = leftProduct;
      }
    }
  }

  return filteredProducts;
}

// This method counts how many products are in stock.
function countStockedItems(products) {
  let stockedItems = 0;

  for (let index = 0; index < products.length; index += 1) {
    if ((products[index].stock || 0) > 0) {
      stockedItems = stockedItems + 1;
    }
  }

  return stockedItems;
}

// This method gets the first few categories for the hero panel.
function getHighlightedCategories(categoryList) {
  const highlightedCategories = [];

  for (let index = 1; index < categoryList.length && highlightedCategories.length < 4; index += 1) {
    highlightedCategories.push(categoryList[index]);
  }

  return highlightedCategories;
}

// This method finds the currently selected seller object.
function findActiveSeller(sellerList, selectedSeller) {
  if (selectedSeller === 'All') {
    return null;
  }

  for (let index = 0; index < sellerList.length; index += 1) {
    if (sellerList[index].name === selectedSeller) {
      return sellerList[index];
    }
  }

  return null;
}

// This method builds a short avatar label from a seller name.
function getSellerInitials(product) {
  const sellerName = getSellerLabel(product);
  const words = sellerName.split(' ');
  let initials = '';

  for (let index = 0; index < words.length; index += 1) {
    if (words[index]) {
      initials = initials + words[index][0];
    }

    if (initials.length === 2) {
      break;
    }
  }

  return initials.toUpperCase();
}

// This method renders the connected marketplace page.
export default function Marketplace({ intro = 'marketplace' }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const selectedCategory = getFilterValue(location.search, 'category', 'All');
  const selectedSeller = getFilterValue(location.search, 'seller', 'All');
  const selectedSort = getFilterValue(location.search, 'sort', 'featured');
  const searchValue = getFilterValue(location.search, 'search', '');
  const availabilityValue = getFilterValue(location.search, 'availability', '');
  const inStockOnly = availabilityValue === 'in-stock';

  const categoryList = buildCategoryList(products);
  const sellerList = buildSellerList(products);
  const filteredProducts = buildFilteredProducts(
    products,
    selectedCategory,
    selectedSeller,
    inStockOnly,
    searchValue,
    selectedSort,
  );
  const highlightedCategories = getHighlightedCategories(categoryList);
  const activeSeller = findActiveSeller(sellerList, selectedSeller);
  const stockedItemCount = countStockedItems(products);

  // This method loads products from the backend.
  useEffect(() => {
    loadProducts();
  }, []);

  // This method requests the public product list from the backend.
  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await api.getProducts();
      setProducts(response.data);
      setErrorMessage('');
    } catch (error) {
      console.error('Failed to load products', error);
      setErrorMessage('The storefront could not load products from the backend.');
    } finally {
      setLoading(false);
    }
  };

  // This method updates one or more filters in the URL.
  const updateFilters = (updates) => {
    const queryParams = new URLSearchParams(location.search);
    const updateKeys = Object.keys(updates);

    for (let index = 0; index < updateKeys.length; index += 1) {
      const currentKey = updateKeys[index];
      const currentValue = updates[currentKey];
      const shouldRemoveValue =
        currentValue === null ||
        currentValue === undefined ||
        currentValue === '' ||
        currentValue === false ||
        currentValue === 'All';

      if (shouldRemoveValue) {
        queryParams.delete(currentKey);
      } else {
        queryParams.set(currentKey, currentValue);
      }
    }

    navigate({
      pathname: location.pathname,
      search: queryParams.toString() ? `?${queryParams.toString()}` : '',
    });
  };

  // This method clears all current filters.
  const clearFilters = () => {
    navigate(location.pathname);
  };

  // This method adds a product to the cart.
  const handleAddToCart = (product) => {
    addCartItem(product);
  };

  return (
    <div className="market-shell container">

      <div className="market-layout">
        <aside className="market-sidebar">
          <section className="market-filter-card">
            <div className="market-filter-heading">
              <h3>Categories</h3>
              <button type="button" onClick={clearFilters}>Reset</button>
            </div>
            <div className="market-filter-list">
              {categoryList.map((category) => (
                <button
                  key={category.name}
                  type="button"
                  className={`market-filter-item ${selectedCategory === category.name ? 'active' : ''}`}
                  onClick={() => updateFilters({ category: category.name })}
                >
                  <span>{category.name}</span>
                  <strong>{category.count}</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="market-filter-card">
            <div className="market-filter-heading">
              <h3>Sellers</h3>
            </div>
            <div className="market-filter-list">
              {sellerList.slice(0, 6).map((seller) => (
                <button
                  key={seller.name}
                  type="button"
                  className={`market-filter-item ${selectedSeller === seller.name ? 'active' : ''}`}
                  onClick={() => updateFilters({ seller: seller.name })}
                >
                  <span>{seller.name}</span>
                  <strong>{seller.count}</strong>
                </button>
              ))}
            </div>
          </section>

          <section className="market-filter-card">
            <div className="market-filter-heading">
              <h3>Availability</h3>
            </div>
            <label className="market-toggle">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(event) => {
                  if (event.target.checked) {
                    updateFilters({ availability: 'in-stock' });
                  } else {
                    updateFilters({ availability: null });
                  }
                }}
              />
              <span>Show only products in stock</span>
            </label>
          </section>
        </aside>

        <section className="market-content">
          <div className="market-toolbar">
            <div>
              <span className="market-toolbar-label">Now viewing</span>
              <h2>{selectedCategory === 'All' ? 'All categories' : selectedCategory}</h2>
              <p>
                {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
                {searchValue ? ` matching "${searchValue}"` : ''}
              </p>
            </div>

            <div className="market-toolbar-actions">
              <select
                className="input-field market-sort"
                value={selectedSort}
                onChange={(event) => updateFilters({ sort: event.target.value })}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
              <button type="button" className="btn btn-secondary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          </div>

          <div className="market-active-filters">
            <span className="market-active-pill">
              <Tag size={14} />
              {selectedCategory === 'All' ? 'All categories' : selectedCategory}
            </span>
            {selectedSeller !== 'All' && (
              <span className="market-active-pill">
                <Store size={14} />
                {selectedSeller}
              </span>
            )}
            {inStockOnly && (
              <span className="market-active-pill">
                <PackageCheck size={14} />
                In stock only
              </span>
            )}
            {searchValue && <span className="market-active-pill">"{searchValue}"</span>}
          </div>

          {activeSeller && (
            <div className="market-seller-banner">
              <div>
                <span className="market-toolbar-label">Seller spotlight</span>
                <h3>{activeSeller.name}</h3>
              </div>
              <div className="market-seller-banner-meta">
                {activeSeller.email && <span><Mail size={14} /> {activeSeller.email}</span>}
                {activeSeller.phone && <span><Phone size={14} /> {activeSeller.phone}</span>}
              </div>
            </div>
          )}

          {loading ? (
            <div className="market-empty-state">
              <h3>Loading products...</h3>
              <p>The catalog is fetching live seller listings from the backend.</p>
            </div>
          ) : errorMessage ? (
            <div className="market-empty-state">
              <h3>Connection issue</h3>
              <p>{errorMessage}</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="market-empty-state">
              <h3>No products matched these filters.</h3>
              <p>Try clearing a filter or ask a seller to add products to this category.</p>
            </div>
          ) : (
            <div className="market-grid">
              {filteredProducts.map((product) => (
                <article key={product.id} className="market-card">
                  <div className="market-card-media">
                    {product.imageUrl ? (
                      <img src={product.imageUrl} alt={product.name} />
                    ) : (
                      <div className="market-card-fallback">
                        <span>{product.name ? product.name[0] : 'P'}</span>
                        <small>{product.category}</small>
                      </div>
                    )}
                  </div>

                  <div className="market-card-body">
                    <div className="market-card-topline">
                      <span className="badge badge-success">{product.category}</span>
                      <span className={`market-stock ${product.stock > 0 ? 'available' : 'soldout'}`}>
                        {product.stock > 0 
                          ? (user?.role === 'admin' || user?.role === 'seller' ? `${product.stock} in stock` : 'In stock') 
                          : 'Out of stock'}
                      </span>
                    </div>

                    <h3>{product.name}</h3>
                    {product.description && <p className="market-description">{product.description}</p>}

                    <div className="market-seller-card">
                      <div className="market-seller-avatar">
                        {getSellerInitials(product)}
                      </div>
                      <div className="market-seller-copy">
                        <strong>{getSellerLabel(product)}</strong>
                        {product.sellerEmail && <span><Mail size={14} /> {product.sellerEmail}</span>}
                        {product.sellerPhone && <span><Phone size={14} /> {product.sellerPhone}</span>}
                      </div>
                    </div>

                    <div className="market-card-footer">
                      <div>
                        <span className="market-price-label">Price</span>
                        <strong className="market-price">{formatCurrency(product.price)}</strong>
                      </div>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock === 0}
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
