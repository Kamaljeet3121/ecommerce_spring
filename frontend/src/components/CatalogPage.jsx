import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function CatalogPage({ auth, onCartChanged, notify }) {
  const [categories, setCategories] = useState([]);
  const [productsData, setProductsData] = useState({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ category: '', keyword: '', minPrice: '', maxPrice: '', sort: 'id,asc', page: 0, size: 8 });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [qtyMap, setQtyMap] = useState({});

  const loadCategories = async () => {
    try {
      const data = await api.getCategories();
      setCategories(data || []);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const loadProducts = async (override = filters) => {
    try {
      const data = await api.getProducts(override);
      setProductsData(data);
    } catch (err) {
      notify('error', err.message);
    }
  };

  useEffect(() => {
    loadCategories();
    loadProducts(filters);
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    const next = { ...filters, page: 0 };
    setFilters(next);
    loadProducts(next);
  };

  const handleCategoryProducts = async (catId) => {
    try {
      const data = catId ? await api.getProductsByCategory(catId, 0, filters.size) : await api.getProducts({ ...filters, category: '', page: 0 });
      setFilters({ ...filters, category: catId, page: 0 });
      setProductsData(data);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const openDetails = async (id) => {
    try {
      const detail = await api.getProductById(id);
      setSelectedProduct(detail);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const addToCart = async (productId) => {
    if (!auth.token) {
      notify('error', 'Please log in to add items to your cart.');
      return;
    }
    const quantity = Number(qtyMap[productId] || 1);
    try {
      const cart = await api.addToCart({ productId, quantity });
      notify('success', `Added ${quantity} item(s) to cart. Total: ₹${cart.totalAmount}`);
      onCartChanged();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const changePage = (newPage) => {
    const next = { ...filters, page: newPage };
    setFilters(next);
    loadProducts(next);
  };

  return (
    <div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Browse & Filter Products</h3>
        <form onSubmit={handleFilterSubmit} className="row">
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <input
            placeholder="Keyword (name or brand)"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
          />
          <input
            type="number"
            placeholder="Min Price"
            style={{ width: 110 }}
            value={filters.minPrice}
            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
          />
          <input
            type="number"
            placeholder="Max Price"
            style={{ width: 110 }}
            value={filters.maxPrice}
            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
          />
          <select
            value={filters.sort}
            onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
          >
            <option value="id,asc">Default</option>
            <option value="price,asc">Price: Low to High</option>
            <option value="price,desc">Price: High to Low</option>
            <option value="name,asc">Name: A-Z</option>
          </select>
          <button type="submit" className="btn btn-primary">Filter</button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              const reset = { category: '', keyword: '', minPrice: '', maxPrice: '', sort: 'id,asc', page: 0, size: 8 };
              setFilters(reset);
              loadProducts(reset);
            }}
          >
            Reset
          </button>
        </form>

        {categories.length > 0 && (
          <div className="row" style={{ marginTop: 12 }}>
            <span className="muted">Quick Category (`/api/categories/{'{id}'}/products`):</span>
            <button type="button" className="btn btn-sm" onClick={() => handleCategoryProducts('')}>All</button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`btn btn-sm ${String(filters.category) === String(c.id) ? 'btn-primary' : ''}`}
                onClick={() => handleCategoryProducts(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {productsData.content.length === 0 ? (
        <div className="card">
          <p className="muted" style={{ margin: 0 }}>
            No active products found. Log in as Admin (`admin@ecommerce.com` / `Admin@123`) to create categories and products.
          </p>
        </div>
      ) : (
        <div className="grid">
          {productsData.content.map((p) => (
            <div key={p.id} className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div className="between">
                  <strong>{p.name}</strong>
                  <span className="badge badge-primary">₹{p.price}</span>
                </div>
                <p className="muted">{p.brand || 'Generic'}</p>
              </div>
              <div className="row" style={{ marginTop: 10 }}>
                <input
                  type="number"
                  min={1}
                  style={{ width: 65 }}
                  value={qtyMap[p.id] || 1}
                  onChange={(e) => setQtyMap({ ...qtyMap, [p.id]: e.target.value })}
                />
                <button className="btn btn-primary btn-sm" onClick={() => addToCart(p.id)}>
                  Add to Cart
                </button>
                <button className="btn btn-sm" onClick={() => openDetails(p.id)}>
                  Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {productsData.totalPages > 1 && (
        <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
          <button className="btn btn-sm" disabled={productsData.page === 0} onClick={() => changePage(productsData.page - 1)}>
            Prev
          </button>
          <span className="muted">
            Page {productsData.page + 1} of {productsData.totalPages} ({productsData.totalElements} items)
          </span>
          <button
            className="btn btn-sm"
            disabled={productsData.page + 1 >= productsData.totalPages}
            onClick={() => changePage(productsData.page + 1)}
          >
            Next
          </button>
        </div>
      )}

      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="between">
              <h3 style={{ margin: 0 }}>{selectedProduct.name}</h3>
              <button className="btn btn-sm" onClick={() => setSelectedProduct(null)}>Close</button>
            </div>
            <p className="muted">
              Brand: {selectedProduct.brand || 'N/A'} | Category: {selectedProduct.category?.name}
            </p>
            <p>{selectedProduct.description || 'No description provided.'}</p>
            <p><strong>Price: ₹{selectedProduct.price}</strong></p>
            {selectedProduct.images?.length > 0 && (
              <div>
                <strong>Images:</strong>
                <div className="row" style={{ marginTop: 8 }}>
                  {selectedProduct.images.map((img) => (
                    <div key={img.id} style={{ border: '1px solid var(--border)', padding: 6, borderRadius: 6 }}>
                      <img src={img.imageUrl} alt={selectedProduct.name} style={{ width: 90, height: 90, objectFit: 'cover', display: 'block' }} />
                      {img.isPrimary && <span className="badge badge-primary">Primary</span>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
