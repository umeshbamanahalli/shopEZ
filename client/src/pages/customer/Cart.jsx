import { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GeneralContext } from '../../context/GeneralContext';
import {
  BsTrash3, BsCartX, BsTruck, BsShieldCheck,
  BsBagCheck, BsArrowRightShort, BsInfoCircle,
  BsX, BsPerson, BsTelephone, BsEnvelope,
  BsGeoAlt, BsLock, BsCreditCard2Back
} from 'react-icons/bs';
import '../../styles/Cart.css'; // Importing the externalized stylesheet

const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

/* ─── Checkout Modal Component ───────────────────────────────── */
const PAYMENT_OPTS = [
  { value: 'upi', label: 'UPI', icon: '⚡', desc: 'PhonePe, GPay, Paytm' },
  { value: 'card', label: 'Card', icon: '💳', desc: 'Credit / Debit card' },
  { value: 'netbanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks' },
  { value: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when delivered' },
];

function CheckoutModal({ total, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: '', mobile: '', email: '', address: '', pincode: '', paymentMethod: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const field = (key) => (e) => setForm(p => ({ ...p, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.paymentMethod) return;
    setSubmitting(true);
    try { await onSubmit(form); } finally { setSubmitting(false); }
  };

  return (
    <motion.div 
      className="ct-modal-backdrop" 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ct-modal">
        {/* Header */}
        <div className="ct-modal-header">
          <div>
            <div className="ct-modal-title-row">
              <div className="ct-shield-icon-badge">
                <BsShieldCheck size={16} color="var(--green)" />
              </div>
              <h3>Secure Checkout</h3>
            </div>
            <p className="ct-modal-subtitle">256-bit SSL encrypted · Your data is safe</p>
          </div>
          <button onClick={onClose} className="ct-modal-close-btn">
            <BsX size={18} />
          </button>
        </div>

        {/* Order total pill */}
        <div className="ct-modal-total-pill">
          <span className="ct-total-pill-label">Order Total</span>
          <span className="ct-total-pill-value">{formatINR(total)}</span>
        </div>

        <form onSubmit={handleSubmit} className="ct-modal-form">
          {/* Section 1: Shipping */}
          <div>
            <div className="ct-form-section-title">
              <span className="ct-section-step-number">1</span>
              <span>Shipping Details</span>
            </div>
            <div className="ct-form-fields-stack">
              <div>
                <label className="ct-field-label"><BsPerson size={10} style={{ marginRight: 4 }} />Full Name</label>
                <input className="ct-input" type="text" placeholder="John Doe" value={form.name} onChange={field('name')} required />
              </div>
              <div className="ct-form-grid-half">
                <div>
                  <label className="ct-field-label"><BsTelephone size={10} style={{ marginRight: 4 }} />Mobile</label>
                  <input className="ct-input" type="tel" maxLength={10} placeholder="9876543210" value={form.mobile} onChange={field('mobile')} required />
                </div>
                <div>
                  <label className="ct-field-label">Pincode</label>
                  <input className="ct-input" type="text" maxLength={6} placeholder="416001" value={form.pincode} onChange={field('pincode')} required />
                </div>
              </div>
              <div>
                <label className="ct-field-label"><BsEnvelope size={10} style={{ marginRight: 4 }} />Email</label>
                <input className="ct-input" type="email" placeholder="you@email.com" value={form.email} onChange={field('email')} required />
              </div>
              <div>
                <label className="ct-field-label"><BsGeoAlt size={10} style={{ marginRight: 4 }} />Delivery Address</label>
                <textarea className="ct-textarea" placeholder="House no., Street, City, State…" value={form.address} onChange={field('address')} required />
              </div>
            </div>
          </div>

          {/* Section 2: Payment */}
          <div>
            <div className="ct-form-section-title">
              <span className="ct-section-step-number">2</span>
              <span>Payment Method</span>
            </div>
            <div className="ct-payment-options-grid">
              {PAYMENT_OPTS.map(opt => (
                <button
                  key={opt.value} 
                  type="button"
                  className={`ct-pay-opt${form.paymentMethod === opt.value ? ' selected' : ''}`}
                  onClick={() => setForm(p => ({ ...p, paymentMethod: opt.value }))}
                >
                  <div className="ct-pay-opt-icon">{opt.icon}</div>
                  <div className="ct-pay-opt-label">{opt.label}</div>
                  <div className="ct-pay-opt-desc">{opt.desc}</div>
                </button>
              ))}
            </div>
            {!form.paymentMethod && (
              <p className="ct-payment-warning-nudge">Select a payment method to continue.</p>
            )}
          </div>

          {/* Submit CTA */}
          <motion.button
            type="submit"
            whileTap={{ scale: 0.98 }}
            disabled={submitting || !form.paymentMethod}
            className={`ct-submit-order-btn ${!form.paymentMethod ? 'disabled' : ''}`}
          >
            {submitting ? (
              <><div className="ct-button-spinner" /> Placing Order…</>
            ) : (
              <><BsLock size={15} /> Place Order · {formatINR(total)} <BsArrowRightShort size={20} /></>
            )}
          </motion.button>

          <div className="ct-modal-footer-badge">
            <BsTruck size={12} /> Free delivery on orders above ₹1,000
          </div>
        </form>
      </div>
    </motion.div>
  );
}

/* ─── Cart Item Card Component ───────────────────────────────── */
function CartItemCard({ item, onRemove, animDelay }) {
  const rawPrice = parseFloat(item.price) || 0;
  const rawDiscount = parseFloat(item.discount) || 0;
  const rawQty = parseInt(item.quantity) || 0;
  const finalPrice = Math.floor(rawPrice - (rawPrice * rawDiscount) / 100);
  const lineTotal = finalPrice * rawQty;
  const origTotal = rawPrice * rawQty;

  return (
    <motion.div
      className="ct-item-card"
      initial={{ opacity: 0, y: 14 }} 
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, scale: 0.97 }}
      transition={{ delay: animDelay * 0.05, duration: 0.3 }}
      layout
    >
      <div className="ct-card-img-container">
        <img src={item.mainImg} alt={item.title} />
      </div>

      <div className="ct-card-info-stack">
        <div className="ct-card-header-row">
          <div className="ct-card-text-wrapper">
            <h4>{item.title}</h4>
            <p>{item.description}</p>
          </div>
          <button className="ct-remove-btn" onClick={() => onRemove(item._id)} title="Remove">
            <BsTrash3 size={14} />
          </button>
        </div>

        {/* Spec tags dynamic rendering */}
        <div className="ct-spec-chips-row">
          {[
            { label: 'Size', val: item.size || 'Free' },
            { label: 'Qty', val: `×${rawQty}` },
            rawDiscount > 0 && { label: 'Discount', val: `${rawDiscount}% off` },
          ].filter(Boolean).map(({ label, val }) => (
            <span key={label} className="ct-spec-chip">
              <span className="ct-chip-label">{label}</span>
              <span className="ct-chip-val">{val}</span>
            </span>
          ))}
        </div>

        {/* Dynamic pricing outputs */}
        <div className="ct-card-pricing-row">
          <span className="ct-card-final-price">{formatINR(lineTotal)}</span>
          {rawDiscount > 0 && (
            <span className="ct-card-strikethrough-price">{formatINR(origTotal)}</span>
          )}
          {rawDiscount > 0 && (
            <span className="ct-card-discount-badge">{rawDiscount}% off</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Main Canvas Layout Component ───────────────────────────── */
const Cart = () => {
  const { setCartCount } = useContext(GeneralContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const [totalPrice, setTotalPrice] = useState(0);
  const [totalDiscount, setTotalDiscount] = useState(0);
  const [deliveryFee, setDeliveryFee] = useState(0);

  const userId = localStorage.getItem('userId');

  useEffect(() => { fetchCart(); }, []);
  useEffect(() => { calcTotals(); }, [cartItems]);

  const fetchCart = async () => {
    try {
      const cfg = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      const res = await axios.get('http://localhost:6001/api/cart/fetch-cart', cfg);
      const items = Array.isArray(res.data) ? res.data : [];
      setCartItems(items);
      setCartCount(items.reduce((a, i) => a + (parseInt(i.quantity) || 0), 0));
    } catch (err) {
      console.error(err); setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const removeItem = async (itemId) => {
    setCartItems(p => p.filter(i => i._id !== itemId));
    try {
      const cfg = { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } };
      await axios.delete(`http://localhost:6001/api/cart/remove-item/${itemId}`, cfg);
      fetchCart();
    } catch { fetchCart(); }
  };

  const calcTotals = () => {
    const total = cartItems.reduce((s, i) => s + (parseFloat(i.price) || 0) * (parseInt(i.quantity) || 0), 0);
    const disc = cartItems.reduce((s, i) => {
      const p = parseFloat(i.price) || 0, d = parseFloat(i.discount) || 0, q = parseInt(i.quantity) || 0;
      return s + ((p * d / 100) * q);
    }, 0);
    setTotalPrice(total);
    setTotalDiscount(Math.floor(disc));
    setDeliveryFee(total > 1000 || cartItems.length === 0 ? 0 : 50);
  };

  const grandTotal = totalPrice - totalDiscount + deliveryFee;

  const handlePlaceOrder = async (form) => {
    await axios.post('http://localhost:6001/api/orders/place-cart-order', {
      userId, ...form, orderDate: new Date(),
    });
    setShowModal(false);
    setCartCount(0);
    navigate('/profile');
  };

  if (loading) return (
    <div className="ct-loading-viewport">
      <div className="ct-loading-spinner" />
      <span>Loading your cart…</span>
    </div>
  );

  if (cartItems.length === 0) return (
    <div className="ct-empty-viewport">
      <motion.div className="ct-empty-card" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="ct-empty-icon-box">
          <BsCartX size={36} color="var(--muted)" />
        </div>
        <h2>Your bag is empty</h2>
        <p>You haven't added anything yet. Explore our catalog to find something you'll love.</p>
        <button className="ct-explore-btn" onClick={() => navigate('/products')}>
          Explore Products →
        </button>
      </motion.div>
    </div>
  );

  return (
    <div className="ct-page-canvas">
      <div className="ct-layout-grid">
        
        {/* Left Side Feed Column */}
        <main>
          <div className="ct-feed-header">
            <h1>Shopping Bag</h1>
            <span className="ct-feed-count-badge">
              {cartItems.length} item{cartItems.length !== 1 ? 's' : ''}
            </span>
          </div>

          <motion.div layout className="ct-feed-stack">
            <AnimatePresence>
              {cartItems.map((item, idx) => (
                <CartItemCard key={item._id} item={item} onRemove={removeItem} animDelay={idx} />
              ))}
            </AnimatePresence>
          </motion.div>

          <div className="ct-trust-badges-row">
            {[
              { icon: <BsTruck size={14} />, text: 'Free delivery over ₹1,000', accent: 'var(--au-mid)' },
              { icon: <BsShieldCheck size={14} />, text: 'Secure payments, SSL encrypted', accent: 'var(--green)' },
              { icon: <BsCreditCard2Back size={14} />, text: 'Easy 30-day returns', accent: 'var(--gold)' },
            ].map(({ icon, text, accent }) => (
              <div key={text} className="ct-trust-badge">
                <span style={{ color: accent }}>{icon}</span> {text}
              </div>
            ))}
          </div>
        </main>

        {/* Right Side Order Sticky Breakout Panel */}
        <aside className="ct-sticky-sidebar">
          <div className="ct-summary-card">
            <div className="ct-summary-card-header">
              <div className="ct-summary-header-indicator">
                <span className="ct-glowing-dot" />
                <h3>Order Summary</h3>
              </div>
            </div>

            <div className="ct-summary-card-body">
              <div className="ct-summary-row">
                <span className="ct-row-label">Subtotal ({cartItems.length} items)</span>
                <span className="ct-row-val">{formatINR(totalPrice)}</span>
              </div>
              <div className="ct-summary-row">
                <span className="ct-row-label">Discount</span>
                <span className="ct-row-val green">− {formatINR(totalDiscount)}</span>
              </div>
              <div className="ct-summary-row">
                <span className="ct-row-label">Delivery</span>
                {deliveryFee > 0 ? (
                  <span className="ct-row-val red">+ {formatINR(deliveryFee)}</span>
                ) : (
                  <span className="ct-free-delivery-badge">FREE</span>
                )}
              </div>

              {deliveryFee > 0 && (
                <motion.div className="ct-delivery-nudge-box" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                  <BsInfoCircle size={13} color="var(--gold)" />
                  <span>Add <strong>{formatINR(1000 - totalPrice)}</strong> more for free delivery</span>
                </motion.div>
              )}

              <div className="ct-summary-divider" />

              <div className="ct-grand-total-row">
                <span>Total</span>
                <span className="ct-grand-total-value">{formatINR(grandTotal)}</span>
              </div>

              {totalDiscount > 0 && (
                <div className="ct-savings-banner-wrapper">
                  <span className="ct-savings-banner">
                    🎉 You save {formatINR(totalDiscount)} on this order!
                  </span>
                </div>
              )}

              <motion.button
                className="ct-checkout-btn"
                whileTap={{ scale: .97 }}
                onClick={() => setShowModal(true)}
              >
                <BsBagCheck size={17} /> Checkout · {formatINR(grandTotal)} <BsArrowRightShort size={20} />
              </motion.button>

              <div className="ct-secure-checkout-nudge">
                <BsShieldCheck size={12} color="var(--green)" /> Secure & encrypted payment
              </div>
            </div>
          </div>
        </aside>

      </div>

      <AnimatePresence>
        {showModal && (
          <CheckoutModal
            total={grandTotal}
            onClose={() => setShowModal(false)}
            onSubmit={handlePlaceOrder}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Cart;