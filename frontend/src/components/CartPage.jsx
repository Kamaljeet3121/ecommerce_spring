import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function CartPage({ onCartChanged, onOrderPlaced, notify }) {
  const [cart, setCart] = useState({ id: null, items: [], totalAmount: 0 });
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');

  const loadData = async () => {
    try {
      const [cartData, addrData] = await Promise.all([api.getCart(), api.getAddresses()]);
      setCart(cartData);
      setAddresses(addrData || []);
      const def = (addrData || []).find((a) => a.default || a.isDefault) || (addrData || [])[0];
      if (def) setSelectedAddressId(String(def.id));
    } catch (err) {
      notify('error', err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateQty = async (itemId, quantity) => {
    try {
      const updated = await api.updateCartItem(itemId, { quantity: Number(quantity) });
      setCart(updated);
      onCartChanged();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const removeItem = async (itemId) => {
    try {
      const updated = await api.removeCartItem(itemId);
      setCart(updated);
      onCartChanged();
      notify('success', 'Item removed from cart');
    } catch (err) {
      notify('error', err.message);
    }
  };

  const clearCart = async () => {
    try {
      await api.clearCart();
      setCart({ ...cart, items: [], totalAmount: 0 });
      onCartChanged();
      notify('success', 'Cart cleared');
    } catch (err) {
      notify('error', err.message);
    }
  };

  const placeOrder = async () => {
    if (!selectedAddressId) {
      notify('error', 'Please add and select a shipping address first.');
      return;
    }
    try {
      const order = await api.placeOrder({ addressId: Number(selectedAddressId) });
      notify('success', `Order #${order.id} placed! Status: ${order.status}`);
      onCartChanged();
      onOrderPlaced();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div>
      <div className="card">
        <div className="between" style={{ marginBottom: 12 }}>
          <h2 style={{ margin: 0 }}>Shopping Cart</h2>
          {cart.items?.length > 0 && (
            <button className="btn btn-danger btn-sm" onClick={clearCart}>Clear Cart</button>
          )}
        </div>

        {!cart.items || cart.items.length === 0 ? (
          <p className="muted">Your cart is empty.</p>
        ) : (
          <>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Unit Price</th>
                  <th>Quantity</th>
                  <th>Subtotal</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product.name}</td>
                    <td>₹{item.product.price}</td>
                    <td>
                      <div className="row">
                        <button className="btn btn-sm" disabled={item.quantity <= 1} onClick={() => updateQty(item.id, item.quantity - 1)}>-</button>
                        <span>{item.quantity}</span>
                        <button className="btn btn-sm" onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                      </div>
                    </td>
                    <td><strong>₹{item.subtotal}</strong></td>
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => removeItem(item.id)}>Remove</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="between" style={{ marginTop: 18 }}>
              <div className="row">
                <label><strong>Shipping Address:</strong></label>
                <select value={selectedAddressId} onChange={(e) => setSelectedAddressId(e.target.value)}>
                  <option value="">-- Select Address --</option>
                  {addresses.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.street}, {a.city} - {a.pincode} {(a.default || a.isDefault) ? '(Default)' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="row">
                <span style={{ fontSize: 18 }}><strong>Total: ₹{cart.totalAmount}</strong></span>
                <button className="btn btn-primary" onClick={placeOrder}>Place Order</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
