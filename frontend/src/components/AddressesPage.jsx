import { useEffect, useState } from 'react';
import { api } from '../api/client';

const emptyForm = { street: '', city: '', state: '', pincode: '', country: 'India', isDefault: false };

export default function AddressesPage({ notify }) {
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const load = async () => {
    try {
      const data = await api.getAddresses();
      setAddresses(data || []);
    } catch (err) {
      notify('error', err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateAddress(editingId, form);
        notify('success', 'Address updated');
      } else {
        await api.createAddress(form);
        notify('success', 'Address added');
      }
      setForm(emptyForm);
      setEditingId(null);
      load();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleEdit = (addr) => {
    setEditingId(addr.id);
    setForm({
      street: addr.street,
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      country: addr.country,
      isDefault: Boolean(addr.default ?? addr.isDefault),
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteAddress(id);
      notify('success', 'Address deleted');
      load();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const handleMarkDefault = async (id) => {
    try {
      await api.markDefaultAddress(id);
      notify('success', 'Default address updated');
      load();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div>
      <div className="card">
        <h3 style={{ marginTop: 0 }}>{editingId ? `Edit Address #${editingId}` : 'Add New Address'}</h3>
        <form onSubmit={handleSubmit} className="row">
          <input placeholder="Street *" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} required />
          <input placeholder="City *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          <input placeholder="State *" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required />
          <input placeholder="Pincode *" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} required />
          <input placeholder="Country *" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} required />
          <label className="row" style={{ gap: 6 }}>
            <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} />
            Default
          </label>
          <button type="submit" className="btn btn-primary">{editingId ? 'Update' : 'Add Address'}</button>
          {editingId && (
            <button type="button" className="btn" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
              Cancel
            </button>
          )}
        </form>
      </div>

      <div className="grid">
        {addresses.map((a) => {
          const isDef = Boolean(a.default ?? a.isDefault);
          return (
            <div key={a.id} className="card">
              <div className="between">
                <strong>Address #{a.id}</strong>
                {isDef && <span className="badge badge-success">Default</span>}
              </div>
              <p style={{ margin: '8px 0' }}>
                {a.street}<br />
                {a.city}, {a.state} - {a.pincode}<br />
                {a.country}
              </p>
              <div className="row">
                <button className="btn btn-sm" onClick={() => handleEdit(a)}>Edit</button>
                {!isDef && (
                  <button className="btn btn-sm btn-primary" onClick={() => handleMarkDefault(a.id)}>Set Default</button>
                )}
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(a.id)}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
