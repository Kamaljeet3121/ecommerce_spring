import { useState } from 'react';
import { api } from '../api/client';

export default function AuthPanel({ onLoginSuccess, notify }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await api.register({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone || undefined,
        });
        notify('success', `Registered ${res.email} (${res.role}). You can now log in.`);
        setMode('login');
      } else {
        const res = await api.login({ email: form.email, password: form.password });
        localStorage.setItem('jwt_token', res.token);
        localStorage.setItem('user_role', res.role);
        localStorage.setItem('user_email', form.email);
        notify('success', `Logged in as ${form.email} (${res.role})`);
        onLoginSuccess({ token: res.token, role: res.role, email: form.email });
      }
    } catch (err) {
      notify('error', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillAdmin = () => {
    setMode('login');
    setForm({ ...form, email: 'admin@ecommerce.com', password: 'Admin@123' });
  };

  return (
    <div className="card" style={{ maxWidth: 460, margin: '24px auto' }}>
      <div className="between" style={{ marginBottom: 14 }}>
        <h2 style={{ margin: 0 }}>{mode === 'login' ? 'Login' : 'Create Account'}</h2>
        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${mode === 'login' ? 'btn-primary' : ''}`}
            onClick={() => setMode('login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === 'register' ? 'btn-primary' : ''}`}
            onClick={() => setMode('register')}
          >
            Register
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
        {mode === 'register' && (
          <input
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email *"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          type="password"
          placeholder="Password (min 8 chars) *"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {mode === 'register' && (
          <input
            placeholder="Phone (optional)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        )}

        <div className="between">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
          <button type="button" className="btn btn-sm" onClick={fillAdmin}>
            Fill Seeded Admin
          </button>
        </div>
      </form>
    </div>
  );
}
