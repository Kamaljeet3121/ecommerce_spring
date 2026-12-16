const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

function getToken() {
  return localStorage.getItem('jwt_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return null;
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const fieldMsg = data?.fieldErrors
      ? ' (' + Object.entries(data.fieldErrors).map(([k, v]) => `${k}: ${v}`).join(', ') + ')'
      : '';
    const message = (data?.message || res.statusText || 'Request failed') + fieldMsg;
    const err = new Error(message);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  // Auth
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),

  // Categories
  getCategories: () => request('/api/categories'),
  getProductsByCategory: (id, page = 0, size = 10) =>
    request(`/api/categories/${id}/products?page=${page}&size=${size}`),
  createCategory: (body) => request('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
  updateCategory: (id, body) => request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),

  // Products
  getProducts: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.category) qs.set('category', params.category);
    if (params.keyword) qs.set('keyword', params.keyword);
    if (params.minPrice !== '' && params.minPrice != null) qs.set('minPrice', params.minPrice);
    if (params.maxPrice !== '' && params.maxPrice != null) qs.set('maxPrice', params.maxPrice);
    qs.set('page', params.page ?? 0);
    qs.set('size', params.size ?? 10);
    if (params.sort) qs.set('sort', params.sort);
    return request(`/api/products?${qs.toString()}`);
  },
  getProductById: (id) => request(`/api/products/${id}`),
  createProduct: (body) => request('/api/products', { method: 'POST', body: JSON.stringify(body) }),
  updateProduct: (id, body) => request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  addProductImage: (id, body) =>
    request(`/api/products/${id}/images`, { method: 'POST', body: JSON.stringify(body) }),
  removeProductImage: (id, imageId) =>
    request(`/api/products/${id}/images/${imageId}`, { method: 'DELETE' }),

  // Addresses
  getAddresses: () => request('/api/addresses'),
  createAddress: (body) => request('/api/addresses', { method: 'POST', body: JSON.stringify(body) }),
  updateAddress: (id, body) => request(`/api/addresses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAddress: (id) => request(`/api/addresses/${id}`, { method: 'DELETE' }),
  markDefaultAddress: (id) => request(`/api/addresses/${id}/default`, { method: 'PATCH' }),

  // Cart
  getCart: () => request('/api/cart'),
  addToCart: (body) => request('/api/cart/items', { method: 'POST', body: JSON.stringify(body) }),
  updateCartItem: (itemId, body) =>
    request(`/api/cart/items/${itemId}`, { method: 'PUT', body: JSON.stringify(body) }),
  removeCartItem: (itemId) => request(`/api/cart/items/${itemId}`, { method: 'DELETE' }),
  clearCart: () => request('/api/cart', { method: 'DELETE' }),

  // Orders (Customer)
  placeOrder: (body) => request('/api/orders', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request('/api/orders'),
  getOrderById: (id) => request(`/api/orders/${id}`),
  cancelOrder: (id) => request(`/api/orders/${id}/cancel`, { method: 'PUT' }),

  // Orders (Admin)
  getAllOrders: () => request('/api/admin/orders'),
  updateOrderStatus: (id, status) =>
    request(`/api/admin/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) }),
};
