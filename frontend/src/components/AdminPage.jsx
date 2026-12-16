import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function AdminPage({ notify }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  const [catForm, setCatForm] = useState({ name: '', description: '', parentId: '' });
  const [editCatId, setEditCatId] = useState(null);

  const [prodForm, setProdForm] = useState({ name: '', description: '', price: '', brand: '', categoryId: '' });
  const [editProdId, setEditProdId] = useState(null);

  const [imageModalProduct, setImageModalProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);

  const loadAll = async () => {
    try {
      const [cats, prods, ords] = await Promise.all([
        api.getCategories(),
        api.getProducts({ page: 0, size: 50 }),
        api.getAllOrders(),
      ]);
      setCategories(cats || []);
      setProducts(prods?.content || []);
      setOrders(ords || []);
    } catch (err) {
      notify('error', err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  // Category handlers
  const submitCategory = async (e) => {
    e.preventDefault();
    const payload = {
      name: catForm.name,
      description: catForm.description || undefined,
      parentId: catForm.parentId ? Number(catForm.parentId) : null,
    };
    try {
      if (editCatId) {
        await api.updateCategory(editCatId, payload);
        notify('success', 'Category updated');
      } else {
        await api.createCategory(payload);
        notify('success', 'Category created');
      }
      setCatForm({ name: '', description: '', parentId: '' });
      setEditCatId(null);
      loadAll();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const deleteCategory = async (id) => {
    try {
      await api.deleteCategory(id);
      notify('success', 'Category deleted');
      loadAll();
    } catch (err) {
      notify('error', err.message);
    }
  };

  // Product handlers
  const submitProduct = async (e) => {
    e.preventDefault();
    const payload = {
      name: prodForm.name,
      description: prodForm.description,
      price: Number(prodForm.price),
      brand: prodForm.brand,
      categoryId: Number(prodForm.categoryId),
      active: true,
    };
    try {
      if (editProdId) {
        await api.updateProduct(editProdId, payload);
        notify('success', 'Product updated');
      } else {
        await api.createProduct(payload);
        notify('success', 'Product created');
      }
      setProdForm({ name: '', description: '', price: '', brand: '', categoryId: '' });
      setEditProdId(null);
      loadAll();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const startEditProduct = async (id) => {
    try {
      const detail = await api.getProductById(id);
      setEditProdId(id);
      setProdForm({
        name: detail.name,
        description: detail.description || '',
        price: detail.price,
        brand: detail.brand || '',
        categoryId: String(detail.category?.id || ''),
      });
    } catch (err) {
      notify('error', err.message);
    }
  };

  const deactivateProduct = async (id) => {
    try {
      await api.deleteProduct(id);
      notify('success', `Product #${id} deactivated (soft deleted)`);
      loadAll();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const openImages = async (id) => {
    try {
      const detail = await api.getProductById(id);
      setImageModalProduct(detail);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const addImage = async (e) => {
    e.preventDefault();
    try {
      await api.addProductImage(imageModalProduct.id, { imageUrl, isPrimary });
      setImageUrl('');
      setIsPrimary(false);
      notify('success', 'Product image added');
      openImages(imageModalProduct.id);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const removeImage = async (imageId) => {
    try {
      await api.removeProductImage(imageModalProduct.id, imageId);
      notify('success', 'Product image removed');
      openImages(imageModalProduct.id);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.updateOrderStatus(orderId, status);
      notify('success', `Order #${orderId} updated to ${status}`);
      loadAll();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div>
      {/* Categories */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Admin: Manage Categories</h3>
        <form onSubmit={submitCategory} className="row" style={{ marginBottom: 12 }}>
          <input placeholder="Category Name *" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
          <input placeholder="Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
          <select value={catForm.parentId} onChange={(e) => setCatForm({ ...catForm, parentId: e.target.value })}>
            <option value="">No Parent (Top-level)</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">{editCatId ? 'Update' : 'Create'}</button>
          {editCatId && (
            <button type="button" className="btn" onClick={() => { setEditCatId(null); setCatForm({ name: '', description: '', parentId: '' }); }}>
              Cancel
            </button>
          )}
        </form>

        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Parent</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.name}</td>
                <td>{c.parentName || '-'}</td>
                <td className="row">
                  <button className="btn btn-sm" onClick={() => { setEditCatId(c.id); setCatForm({ name: c.name, description: c.description || '', parentId: c.parentId ? String(c.parentId) : '' }); }}>Edit</button>
                  <button className="btn btn-danger btn-sm" onClick={() => deleteCategory(c.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Products */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Admin: Manage Products</h3>
        <form onSubmit={submitProduct} className="row" style={{ marginBottom: 12 }}>
          <input placeholder="Product Name *" value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} required />
          <input placeholder="Description" value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} />
          <input type="number" step="0.01" placeholder="Price *" style={{ width: 100 }} value={prodForm.price} onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })} required />
          <input placeholder="Brand" style={{ width: 120 }} value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })} />
          <select value={prodForm.categoryId} onChange={(e) => setProdForm({ ...prodForm, categoryId: e.target.value })} required>
            <option value="">Select Category *</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <button type="submit" className="btn btn-primary">{editProdId ? 'Update' : 'Create'}</button>
          {editProdId && (
            <button type="button" className="btn" onClick={() => { setEditProdId(null); setProdForm({ name: '', description: '', price: '', brand: '', categoryId: '' }); }}>
              Cancel
            </button>
          )}
        </form>

        <table>
          <thead>
            <tr><th>ID</th><th>Name</th><th>Brand</th><th>Price</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.brand || '-'}</td>
                <td>₹{p.price}</td>
                <td className="row">
                  <button className="btn btn-sm" onClick={() => startEditProduct(p.id)}>Edit</button>
                  <button className="btn btn-sm" onClick={() => openImages(p.id)}>Images</button>
                  <button className="btn btn-danger btn-sm" onClick={() => deactivateProduct(p.id)}>Deactivate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Orders */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Admin: Manage All Orders</h3>
        <table>
          <thead>
            <tr><th>ID</th><th>Status</th><th>Total</th><th>Date</th><th>Update Status</th></tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>#{o.id}</td>
                <td><span className="badge badge-primary">{o.status}</span></td>
                <td>₹{o.totalAmount}</td>
                <td>{new Date(o.orderDate).toLocaleString()}</td>
                <td className="row">
                  {['PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
                    <button
                      key={st}
                      className="btn btn-sm"
                      disabled={o.status === st || o.status === 'DELIVERED' || o.status === 'CANCELLED'}
                      onClick={() => updateOrderStatus(o.id, st)}
                    >
                      {st}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {imageModalProduct && (
        <div className="modal-backdrop" onClick={() => setImageModalProduct(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="between">
              <h3 style={{ margin: 0 }}>Images for {imageModalProduct.name}</h3>
              <button className="btn btn-sm" onClick={() => setImageModalProduct(null)}>Close</button>
            </div>
            <form onSubmit={addImage} className="row" style={{ margin: '12px 0' }}>
              <input placeholder="Image URL *" style={{ flex: 1 }} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} required />
              <label className="row" style={{ gap: 6 }}>
                <input type="checkbox" checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} />
                Primary
              </label>
              <button type="submit" className="btn btn-primary btn-sm">Add Image</button>
            </form>
            {imageModalProduct.images?.map((img) => (
              <div key={img.id} className="between" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                <span className="muted" style={{ wordBreak: 'break-all' }}>{img.imageUrl} {img.isPrimary ? '(Primary)' : ''}</span>
                <button className="btn btn-danger btn-sm" onClick={() => removeImage(img.id)}>Remove</button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
