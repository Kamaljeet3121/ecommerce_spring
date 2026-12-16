import { useEffect, useState } from 'react';
import { api } from './api/client';
import AuthPanel from './components/AuthPanel';
import CatalogPage from './components/CatalogPage';
import CartPage from './components/CartPage';
import AddressesPage from './components/AddressesPage';
import OrdersPage from './components/OrdersPage';
import AdminPage from './components/AdminPage';

export default function App() {
  const [page, setPage] = useState('catalog');
  const [auth, setAuth] = useState({
    token: localStorage.getItem('jwt_token') || '',
    role: localStorage.getItem('user_role') || '',
    email: localStorage.getItem('user_email') || '',
  });
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState(null);

  const notify = (type, message) => {
    setToast({ type, message });
  };

  const refreshCartCount = async () => {
    if (!auth.token) {
      setCartCount(0);
      return;
    }
    try {
      const cart = await api.getCart();
      const count = (cart?.items || []).reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
    } catch {
      setCartCount(0);
    }
  };

  useEffect(() => {
    refreshCartCount();
  }, [auth.token]);

  const logout = () => {
    localStorage.removeItem('jwt_token');
    localStorage.removeItem('user_role');
    localStorage.removeItem('user_email');
    setAuth({ token: '', role: '', email: '' });
    setCartCount(0);
    setPage('catalog');
    notify('success', 'Logged out');
  };

  return (
    <div>
      <nav className="navbar">
        <div className="brand" onClick={() => setPage('catalog')}>
          E-Commerce Phase 1
        </div>
        <div className="nav-links">
          <button className={`nav-btn ${page === 'catalog' ? 'active' : ''}`} onClick={() => setPage('catalog')}>
            Catalog
          </button>
          {auth.token && (
            <>
              <button className={`nav-btn ${page === 'cart' ? 'active' : ''}`} onClick={() => setPage('cart')}>
                Cart ({cartCount})
              </button>
              <button className={`nav-btn ${page === 'addresses' ? 'active' : ''}`} onClick={() => setPage('addresses')}>
                Addresses
              </button>
              <button className={`nav-btn ${page === 'orders' ? 'active' : ''}`} onClick={() => setPage('orders')}>
                Orders
              </button>
            </>
          )}
          {auth.role === 'ADMIN' && (
            <button className={`nav-btn ${page === 'admin' ? 'active' : ''}`} onClick={() => setPage('admin')}>
              Admin
            </button>
          )}
        </div>
        <div className="row">
          {auth.token ? (
            <>
              <span className="muted">{auth.email} ({auth.role})</span>
              <button className="btn btn-sm" onClick={logout}>Logout</button>
            </>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => setPage('auth')}>
              Login / Register
            </button>
          )}
        </div>
      </nav>

      <div className="container">
        {toast && (
          <div className={`alert ${toast.type === 'error' ? 'alert-error' : 'alert-success'}`}>
            <span>{toast.message}</span>
            <button className="btn btn-sm" onClick={() => setToast(null)}>Dismiss</button>
          </div>
        )}

        {page === 'auth' && (
          <AuthPanel
            onLoginSuccess={(nextAuth) => {
              setAuth(nextAuth);
              setPage(nextAuth.role === 'ADMIN' ? 'admin' : 'catalog');
            }}
            notify={notify}
          />
        )}
        {page === 'catalog' && (
          <CatalogPage auth={auth} onCartChanged={refreshCartCount} notify={notify} />
        )}
        {page === 'cart' && auth.token && (
          <CartPage
            onCartChanged={refreshCartCount}
            onOrderPlaced={() => setPage('orders')}
            notify={notify}
          />
        )}
        {page === 'addresses' && auth.token && <AddressesPage notify={notify} />}
        {page === 'orders' && auth.token && <OrdersPage notify={notify} />}
        {page === 'admin' && auth.role === 'ADMIN' && <AdminPage notify={notify} />}
      </div>
    </div>
  );
}
