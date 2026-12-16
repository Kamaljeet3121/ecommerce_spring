import { useEffect, useState } from 'react';
import { api } from '../api/client';

export default function OrdersPage({ notify }) {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const loadOrders = async () => {
    try {
      const data = await api.getMyOrders();
      setOrders(data || []);
    } catch (err) {
      notify('error', err.message);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const viewOrder = async (id) => {
    try {
      const data = await api.getOrderById(id);
      setSelectedOrder(data);
    } catch (err) {
      notify('error', err.message);
    }
  };

  const cancelOrder = async (id) => {
    try {
      await api.cancelOrder(id);
      notify('success', `Order #${id} cancelled`);
      loadOrders();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div>
      <div className="card">
        <div className="between">
          <h2 style={{ margin: 0 }}>My Orders</h2>
          <button className="btn btn-sm" onClick={loadOrders}>Refresh</button>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="card"><p className="muted">No orders yet.</p></div>
      ) : (
        orders.map((o) => (
          <div key={o.id} className="card">
            <div className="between">
              <div>
                <strong>Order #{o.id}</strong>{' '}
                <span className={`badge ${o.status === 'CANCELLED' ? 'badge-danger' : o.status === 'DELIVERED' ? 'badge-success' : 'badge-primary'}`}>
                  {o.status}
                </span>
                <div className="muted">Date: {new Date(o.orderDate).toLocaleString()}</div>
              </div>
              <div className="row">
                <strong>Total: ₹{o.totalAmount}</strong>
                <button className="btn btn-sm" onClick={() => viewOrder(o.id)}>View Details</button>
                {o.status === 'PENDING' && (
                  <button className="btn btn-danger btn-sm" onClick={() => cancelOrder(o.id)}>Cancel</button>
                )}
              </div>
            </div>
          </div>
        ))
      )}

      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="between">
              <h3 style={{ margin: 0 }}>Order #{selectedOrder.id} ({selectedOrder.status})</h3>
              <button className="btn btn-sm" onClick={() => setSelectedOrder(null)}>Close</button>
            </div>
            <p className="muted">
              Ship to: {selectedOrder.shippingAddress?.street}, {selectedOrder.shippingAddress?.city}, {selectedOrder.shippingAddress?.state} - {selectedOrder.shippingAddress?.pincode}
            </p>
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price at Purchase</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items?.map((item, idx) => (
                  <tr key={idx}>
                    <td>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>₹{item.priceAtPurchase}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ textAlign: 'right' }}><strong>Total: ₹{selectedOrder.totalAmount}</strong></p>
          </div>
        </div>
      )}
    </div>
  );
}
