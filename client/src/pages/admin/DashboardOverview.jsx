import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Banknote, ShoppingBag, Package, Users, TrendingUp, 
  CheckCircle, Clock, Eye, X, AlertCircle, ShoppingCart, User
} from 'lucide-react';
import '../../styles/DashboardOverview.css';

const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

function StatCard({ label, value, icon, colorClass }) {
  return (
    <div className="dov-stat-card">
      <div className={`dov-stat-card__icon ${colorClass}`}>{icon}</div>
      <div className="dov-stat-card__content">
        <div className="dov-stat-card__label">{label}</div>
        <div className="dov-stat-card__value">{value}</div>
      </div>
    </div>
  );
}

export default function DashboardOverview({ products = [], orders = [], users = [] }) {
  const [selectedProductStats, setSelectedProductStats] = useState(null);


  // Index users by ID for rapid O(1) cross-referencing lookups
  const usersMap = useMemo(() => {
    const map = {};
    users.forEach(u => {
      const id = u._id || u.id;
      if (id) map[id] = u;
    });
    
    return map;
  }, [users]);
// const customersOnly = usersMap.filter(
//         (user) => user.usertype === 'customer' || user.usertype === 'customer'
//       );
  // 1. Group records by unique Product ID
  const groupedProductPerformance = useMemo(() => {
    const groups = {};

    orders.forEach((item) => {
      const pId = item.productId || item._id || item.id || 'unknown-product';
      const status = (item.orderStatus || 'PENDING').toUpperCase().trim();
      const qty = Number(item.quantity || item.qty || 1);
      const price = Number(item.price || 0);
      
      // Extract buyer identity info from orders or fallback safely
      const buyerId = item.userId || item.customerId || item.user;
      const associatedUser = usersMap[buyerId] || { 
        name: item.customerName || item.userName || 'Anonymous Buyer', 
        email: item.customerEmail || 'No Email Registered' 
      };

      if (!groups[pId]) {
        groups[pId] = {
          productId: pId,
          name: item.name || 'Premium Catalog Product',
          mainImg: item.mainImg || '',
          totalOrdersCount: 0,
          totalUnitsSold: 0,
          totalRevenue: 0,
          delivered: 0,
          cancelled: 0,
          pending: 0,
          salesHistory: []
        };
      }

      groups[pId].totalOrdersCount += 1;
      groups[pId].totalUnitsSold += qty;
      groups[pId].totalRevenue += price * qty;
      
      groups[pId].salesHistory.push({
        ...item,
        quantity: qty,
        price: price,
        status: status,
        buyer: associatedUser
      });

      if (status === 'DELIVERED') groups[pId].delivered += qty;
      else if (status === 'CANCELLED') groups[pId].cancelled += qty;
      else groups[pId].pending += qty;
    });

    return Object.values(groups);
  }, [orders, usersMap]);



  // Global aggregate metrics totals
  const overallMetrics = useMemo(() => {
    const revenue = orders.reduce((sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || item.qty || 1)), 0);
    const deliveredCount = orders.filter(o => (o.orderStatus || '').toUpperCase() === 'DELIVERED').length;
    return { revenue, delivered: deliveredCount };
  }, [orders]);

  // Top 5 elements line matrix for graph
  const chartBars = useMemo(() => {
    const sorted = [...groupedProductPerformance]
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 5);
    const maxVal = Math.max(...sorted.map(p => p.totalRevenue), 1);
    return sorted.map(p => ({ ...p, pct: (p.totalRevenue / maxVal) * 100 }));
  }, [groupedProductPerformance]);

  return (
    <motion.div
      className="dov-wrap"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Top Cards Row */}
      <div className="dov-stats-grid">
        <StatCard label="Total Revenue" value={formatINR(overallMetrics.revenue)} icon={<Banknote size={22} />} colorClass="dov-icon--green" />
        <StatCard label="Orders Fulfilled" value={overallMetrics.delivered} icon={<ShoppingBag size={20} />} colorClass="dov-icon--gold" />
        <StatCard label="Active Catalog" value={products.length} icon={<Package size={20} />} colorClass="dov-icon--purple" />
        <StatCard label="Customers" value={users.filter((user)=>user.usertype == 'customer').length} icon={<Users size={20} />} colorClass="dov-icon--indigo" />
      </div>

      {/* Analytics Graph Rendering Component */}
      {chartBars.length > 0 && (
        <div className="dov-charts-grid">
          <div className="ad-panel chart-card">
            <div className="chart-card__header">
              <h4 className="chart-title">Top Selling Products by Revenue Contribution</h4>
              <span className="ad-live-badge"><TrendingUp size={11} /> Live Graph</span>
            </div>
            <div className="native-product-chart">
              {chartBars.map((bar, idx) => (
                <div key={idx} className="chart-bar-column">
                  <div className="bar-interactive-track">
                    <div className="bar-growth-fill" style={{ height: `${bar.pct}%` }}>
                      <span className="bar-floating-tooltip">{formatINR(bar.totalRevenue)}</span>
                    </div>
                  </div>
                  {bar.mainImg && <img src={bar.mainImg} alt="thumb" className="chart-bar-thumb" />}
                  <span className="chart-bar-label">{bar.name.substring(0, 12)}...</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Deduplicated Table Interface */}
      <div className="ad-panel">
        <div className="ad-panel__head">
          <span className="ad-panel__title">
            <span className="ad-panel__dot" />
            Product Orders Performance Workspace
          </span>
        </div>

        <div className="ad-table-overflow-wrapper">
          <table className="ad-table">
            <thead>
              <tr>
                <th>PRODUCT DETAILS</th>
                <th>ORDER PLACEMENTS</th>
                <th>QUANTITY SOLD</th>
                <th>GROSS VALUE</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {groupedProductPerformance.map((prod) => (
                <tr key={prod.productId}>
                  <td>
                    <div className="product-identity-cell">
                      {prod.mainImg && <img src={prod.mainImg} alt={prod.name} className="dash_orders_img" />}
                      <div className="product-identity-meta">
                        <span className="ad-cell-primary">{prod.name}</span>
                        <span className="ad-code-badge font-mono">{prod.productId}</span>
                      </div>
                    </div>
                  </td>
                  <td><div className="ad-cell-primary font-semibold">{prod.totalOrdersCount} orders</div></td>
                  <td><div className="ad-cell-secondary">{prod.totalUnitsSold} units</div></td>
                  <td><span className="ad-price-text">{formatINR(prod.totalRevenue)}</span></td>
                  <td>
                    <button className="view-details-btn" onClick={() => setSelectedProductStats(prod)}>
                      <Eye size={12} /> Manage Metrics
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Modal view containing Order lists and cross-referenced Customers */}
      <AnimatePresence>
        {selectedProductStats && (
          <div className="dov-modal-overlay" onClick={() => setSelectedProductStats(null)}>
            <motion.div 
              className="dov-modal-content product-management-modal"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
            >
              <div className="dov-modal-header">
                <div className="modal-header-product-profile">
                  {selectedProductStats.mainImg && (
                    <img src={selectedProductStats.mainImg} alt="avatar" className="modal-header-avatar" />
                  )}
                  <div>
                    <h3>{selectedProductStats.name}</h3>
                    <p className="modal-subtitle">ID Reference: {selectedProductStats.productId}</p>
                  </div>
                </div>
                <button className="close-btn" onClick={() => setSelectedProductStats(null)}><X size={18} /></button>
              </div>

              <div className="dov-modal-body">
                {/* Stats Counter Boxes */}
                <div className="modal-stats-summary product-breakdown-grid">
                  <div className="m-stat item-total"><h5>{selectedProductStats.totalUnitsSold}</h5><p>Total Booked</p></div>
                  <div className="m-stat green"><h5>{selectedProductStats.delivered}</h5><p>Delivered</p></div>
                  <div className="m-stat red"><h5>{selectedProductStats.cancelled}</h5><p>Cancelled</p></div>
                  <div className="m-stat amber"><h5>{selectedProductStats.pending}</h5><p>Pending</p></div>
                </div>

                <div className="modal-order-summary-box">
                  <div className="summary-line">
                    <span>Total Financial Valuation:</span>
                    <strong className="ad-price-text">{formatINR(selectedProductStats.totalRevenue)}</strong>
                  </div>
                </div>

                {/* Orders Log with linked Active Customers Profile Data */}
                <div className="modal-internal-orders-header">
                  <h4>Associated Order Invoices & Customer Details</h4>
                </div>
                
                <div className="modal-inner-orders-log-list customer-orders-container">
                  {selectedProductStats.salesHistory.map((log, index) => (
                    <div key={index} className="customer-log-card">
                      <div className="customer-card-top">
                        <div className="customer-identity-subtext">
                          <div className="customer-avatar-badge"><User size={12} /></div>
                          <div>
                            <span className="customer-profile-name">{log.buyer.name}</span>
                            <span className="customer-profile-email">{log.buyer.email}</span>
                          </div>
                        </div>
                        <span className={`ad-status-badge ad-status-badge--${(log.status || 'PENDING').toLowerCase()}`}>
                          {log.status}
                        </span>
                      </div>
                      
                      <div className="customer-card-bottom">
                        <span className="log-order-id font-mono">Invoice Order ID: {log.id || log._id || 'N/A'}</span>
                        <span className="customer-purchase-meta">
                          Qty: <strong>{log.quantity}</strong> &middot; Price: {formatINR(log.price)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="modal-options-section">
                  <h4>Inventory Operations</h4>
                  <div className="action-options-grid">
                    <button className="action-opt-item success-variant" onClick={() => alert('Stock modifier selected')}>
                      <ShoppingCart size={13} /> Adjust Stock
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}