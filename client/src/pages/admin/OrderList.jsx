import { motion } from 'framer-motion';
import { Trash2, CheckCircle, Clock } from 'lucide-react';
import '../../styles/OrderList.css';

const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

export default function OrderList({ orders, showToast, setOrders }) {
  const handleDelete = (id) => {
    if (!window.confirm('Remove this order record?')) return;
    setOrders(prev => prev.filter(o => (o._id || o.id) !== id));
    showToast('Order record removed.');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div className="ad-panel">
        <div className="ad-panel__head">
          <span className="ad-panel__title">
            <span className="ad-panel__dot" />
            Order Ledger
          </span>
          <span className="ad-count-badge">{(orders || []).length} Orders</span>
        </div>

        {(!orders || orders.length === 0) ? (
          <div className="ol-empty">
            <p>No orders found.</p>
          </div>
        ) : (
          <table className="ad-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Product</th>
                <th>Quantity</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const oid    = order._id || order.id;
                const status = (order.orderStatus || 'pending').toLowerCase();
                return (
                  <tr key={oid}>
                    <td><span className="ad-code-badge">{oid}</span></td>
                    <td>
                      {order.mainImg && (
                        <img src={order.mainImg} alt="product" className="dash_orders_img" />
                      )}
                    </td>
                    <td>
                      <div className="ad-cell-primary">{order.quantity ?? '—'}</div>
                    </td>
                    <td>
                      <div className="ad-cell-secondary">
                        {order.orderDate
                          ? new Date(order.orderDate).toLocaleDateString('en-IN')
                          : order.date || '—'}
                      </div>
                    </td>
                    <td><span className="ad-price-text">{formatINR(order.price)}</span></td>
                    <td>
                      <span className={`ad-status-badge ad-status-badge--${status === 'delivered' ? 'delivered' : status === 'processing' ? 'processing' : 'pending'}`}>
                        {status === 'delivered' ? <CheckCircle size={11} /> : <Clock size={11} />}
                        {status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div className="ad-actions">
                        <button
                          className="ad-icon-btn ad-icon-btn--delete"
                          onClick={() => handleDelete(oid)}
                          title="Delete Order"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </motion.div>
  );
}