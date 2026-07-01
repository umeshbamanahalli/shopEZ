import { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  BsReceipt, BsCalendarCheck, BsXCircle, BsPerson, BsGeoAlt, 
  BsCreditCard, BsBoxSeam, BsClock, BsCheckCircle, BsEye 
} from 'react-icons/bs';
import '../../styles/AllOrders.css';

const AllOrders = () => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null); // Tracks active modal data context

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`http://localhost:6001/api/orders/fetch-orders`);
      setOrders([...response.data].reverse());
    } catch (err) {
      console.error("Failed syncing orders manifest pipeline:", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order entry permanently?")) return;
    try {
      const { data } = await axios.put('http://localhost:6001/api/orders/cancel-order', { orderId });
      alert(data.message || "Order marked cancelled.");
      setSelectedOrder(null); // Close modal
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Order cancellation execution failed.");
    }
  };

  const updateOrderStatus = async (id, statusValue) => {
    if (!statusValue) return alert("Select an explicit operational state pathway first.");
    try {
      await axios.put('http://localhost:6001/api/orders/update-order-status', { id, updateStatus: statusValue });
      alert(`Fulfillment state migrated to: ${statusValue}`);
      setSelectedOrder(null); // Close modal
      fetchOrders();
    } catch (err) {
      console.error(err);
      alert("Order validation status update rejected.");
    }
  };

  const getStatusBadgeClass = (status) => {
    const checkStr = status?.toLowerCase() || '';
    if (checkStr.includes('deliver')) return 'badge-status-delivered';
    if (checkStr.includes('cancel')) return 'badge-status-cancelled';
    if (checkStr.includes('transit')) return 'badge-status-transit';
    return 'badge-status-placed';
  };

  const getStatusIcon = (status) => {
    const checkStr = status?.toLowerCase() || '';
    if (checkStr.includes('deliver')) return <BsCheckCircle style={{ color: '#10b981' }} />;
    if (checkStr.includes('cancel')) return <BsXCircle style={{ color: '#ef4444' }} />;
    if (checkStr.includes('transit')) return <BsBoxSeam style={{ color: '#3b82f6' }} />;
    return <BsClock style={{ color: '#f59e0b' }} />;
  };

  return (
    <div className="logistics-viewport-canvas">
      
      {/* Premium Header Module Area */}
      <div className="logistics-view-header">
        <div className="logistics-icon-bubble"><BsReceipt /></div>
        <div>
          <h3>Fulfillment Hub</h3>
          <p>Monitor wholesale invoices, manage shipment life cycles, and execute order fulfillment procedures.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="dashboard-loading-spinner-box">
          <div className="spinner-border text-primary" role="status"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-orders-fallback-card">
          <h4>No current invoices found</h4>
          <p>When consumers complete checkout operations, transactions appear instantly here.</p>
        </div>
      ) : (
        <div className="orders-table-wrapper">
          <table className="orders-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Date</th>
                <th>Size</th>
                <th>Qty</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const adjustedUnitPrice = Math.max(0, parseInt(order.price - (order.price * (order.discount || 0)) / 100));
                const totalInvoicePrice = adjustedUnitPrice * order.quantity;

                return (
                  <tr key={order._id}>
                    <td>
                      <div className="orders-table-product-cell">
                        <img
                          src={order.mainImg || "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=150"}
                          alt={order.title}
                        />
                        <span className="orders-table-product-title">{order.title}</span>
                      </div>
                    </td>
                    <td>{order.orderDate?.slice(0, 10) || 'N/A'}</td>
                    <td>{order.size || 'N/A'}</td>
                    <td>{order.quantity}</td>
                    <td className="orders-table-price-cell">&#8377;{totalInvoicePrice}</td>
                    <td>
                      <span className={`status-pill-badge ${getStatusBadgeClass(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>
                      <button className="open-control-center-btn" onClick={() => setSelectedOrder(order)}>
                        <BsEye /> Control Center
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ─── ADMINISTRATIVE CONTROL MODAL WINDOW ─── */}
      {selectedOrder && (() => {
        const order = selectedOrder;
        const adjustedUnitPrice = Math.max(0, parseInt(order.price - (order.price * (order.discount || 0)) / 100));
        const totalInvoicePrice = adjustedUnitPrice * order.quantity;
        const isCompleted = order.orderStatus?.toLowerCase() === 'delivered' || order.orderStatus?.toLowerCase() === 'cancelled';

        return (
          <div className="modal-backdrop-blur-overlay" onClick={() => setSelectedOrder(null)}>
            <div className="admin-control-modal-window" onClick={(e) => e.stopPropagation()}>
              
              <div className="modal-window-header">
                <div className="modal-title-group">
                  {getStatusIcon(order.orderStatus)}
                  <div>
                    <h4>Order Control Center</h4>
                    <p>Reference Document ID: <span className="mono-text">{order._id}</span></p>
                  </div>
                </div>
                <button className="modal-close-icon-btn" onClick={() => setSelectedOrder(null)}>&times;</button>
              </div>

              <div className="modal-window-content-grid">
                {/* Left Panel: Item Summary */}
                <div className="modal-content-panel-left">
                  <div className="modal-product-snapshot">
                    <img src={order.mainImg} alt={order.title} />
                    <div>
                      <h5>{order.title}</h5>
                      <p className="modal-product-desc-clipping">{order.description}</p>
                      <div className="sku-spec-row-pills">
                        <span className="sku-pill"><b>Size:</b> {order.size || 'N/A'}</span>
                        <span className="sku-pill"><b>Quantity:</b> {order.quantity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="modal-pricing-ledger">
                    <div className="ledger-row"><span>Base Price</span><span>&#8377;{order.price}</span></div>
                    <div className="ledger-row"><span>Campaign Markdown</span><span className="discount-text">-{order.discount || 0}%</span></div>
                    <hr />
                    <div className="ledger-row total-highlight"><span>Final Charge Collected</span><span>&#8377;{totalInvoicePrice}</span></div>
                  </div>
                </div>

                {/* Right Panel: Logistics and CRM */}
                <div className="modal-content-panel-right">
                  <div className="crm-details-card-block">
                    <h6><BsPerson /> Customer Accounts Profile</h6>
                    <p><b>Name:</b> {order.name}</p>
                    <p><b>Email:</b> {order.email}</p>
                    <p><b>Phone Interface:</b> {order.mobile}</p>
                  </div>

                  <div className="crm-details-card-block">
                    <h6><BsGeoAlt /> Fulfillment Logistics Route</h6>
                    <p><b>Delivery Endpoint:</b> {order.address}</p>
                    <p><b>Target Pincode Area:</b> {order.pincode}</p>
                    <p className="payment-tag-badge"><BsCreditCard /> Processing: {order.paymentMethod}</p>
                  </div>
                </div>
              </div>

              {/* Bottom Actions Tray */}
              <div className="modal-window-action-footer-tray">
                <div className="footer-timestamp">
                  <BsCalendarCheck /> Received: <b>{order.orderDate?.slice(0, 16).replace('T', ' ')}</b>
                </div>
                
                <div className="footer-admin-interactive-options">
                  {!isCompleted ? (
                    <>
                      <button 
                        className="btn-admin-action-route action-accept"
                        onClick={() => updateOrderStatus(order._id, "Order placed")}
                      >
                        Accept & Process
                      </button>
                      <button 
                        className="btn-admin-action-route action-transit"
                        onClick={() => updateOrderStatus(order._id, "In-transit")}
                      >
                        Dispatch Transit
                      </button>
                      <button 
                        className="btn-admin-action-route action-deliver"
                        onClick={() => updateOrderStatus(order._id, "delivered")}
                      >
                        Mark Delivered
                      </button>
                      
                      {(order.orderStatus?.toLowerCase() === 'order placed' || order.orderStatus?.toLowerCase() === 'in-transit') && (
                        <button 
                          className="btn-admin-action-route action-reject"
                          onClick={() => cancelOrder(order._id)}
                        >
                          Cancel Shipment
                        </button>
                      )}
                    </>
                  ) : (
                    <span className="fulfillment-terminal-state-text">
                      This entry is in a terminal lifecycle state ({order.orderStatus}).
                    </span>
                  )}
                </div>
              </div>

            </div>
          </div>
        );
      })()}

    </div>
  );
};

export default AllOrders;