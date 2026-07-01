import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { 
  Percent, Sparkles, ShoppingBag, Flame, 
  ArrowRight, Clock, ShieldCheck 
} from "lucide-react";
import "../../styles/Deals.css";

const Deals = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Dynamic countdown timer values for urgency
  const [timeLeft, setTimeLeft] = useState({ hours: 14, minutes: 32, seconds: 45 });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const prodRes = await axios.get('http://localhost:6001/api/products/fetch-products');
        setProducts(prodRes.data || []);
      } catch (err) {
        console.error("Operational catalog pipeline failed:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Urgent countdown ticker simulation
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 0, minutes: 0, seconds: 0 };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Filter out products that have valid discounts
  const dealProducts = products.filter(p => p.discount > 0);

  return (
    <div className="deals-page">
      {/* ── Banner Header ── */}
      <div className="deals-hero">
        <div className="hero-badge">
          <Flame size={14} className="flame-icon" />
          <span>Limited Time Offers Only</span>
        </div>
        <h1 className="hero-title">
          Super <span>Deals</span> Hub
        </h1>
        <p className="hero-subtitle">
          Incredible savings across premium gear. Grab yours before inventories run out.
        </p>

        {/* Live Countdown Clock */}
        <div className="deals-countdown">
          <div className="countdown-label">
            <Clock size={16} /> Ends In:
          </div>
          <div className="timer-box">
            <span>{String(timeLeft.hours).padStart(2, '0')}</span>h : 
            <span>{String(timeLeft.minutes).padStart(2, '0')}</span>m : 
            <span>{String(timeLeft.seconds).padStart(2, '0')}</span>s
          </div>
        </div>
      </div>

      {/* ── Main Layout Body ── */}
      <div className="deals-container">
        {loading ? (
          /* ── SKELETON LOADING GRID ── */
          <div className="deals-grid">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="deal-skeleton">
                <div className="sk-img" />
                <div className="sk-title" />
                <div className="sk-row" />
                <div className="sk-btn" />
              </div>
            ))}
          </div>
        ) : dealProducts.length === 0 ? (
          /* ── EMPTY DATA STATE ── */
          <div className="deals-empty">
            <Percent size={48} className="empty-icon" />
            <h3>No Active Markdown Drops</h3>
            <p>All items are currently at basic retail pricing. Check back shortly for promotional rotations!</p>
          </div>
        ) : (
          /* ── ACTIVE OFFERS CATALOG GRID ── */
          <div className="deals-grid">
            {dealProducts.map((p) => {
              // Exact dynamic price calculation based on your backend fields
              const originalPrice = Number(p.price || 0);
              const discountPercent = Number(p.discount || 0);
              const finalPrice = originalPrice * (1 - discountPercent / 100);

              return (
                <div key={p._id} className="deal-card" onClick={() => navigate(`/product/${p._id}`)}>
                  {/* Image Asset Wrapper */}
                  <div className="deal-img-wrapper">
                    {p.mainImg ? (
                      <img src={p.mainImg} alt={p.title} className="deal-img" />
                    ) : (
                      <div className="deal-img-fallback">
                        <ShoppingBag size={32} />
                      </div>
                    )}
                    <div className="deal-badge-pop">
                      <Sparkles size={12} /> {discountPercent}% OFF
                    </div>
                  </div>

                  {/* Text Content */}
                  <div className="deal-content">
                    <span className="deal-cat-tag">{p.category || "Marketplace"}</span>
                    <h3 className="deal-name">{p.title}</h3>
                    
                    {/* Dynamic Pricing Metrics */}
                    <div className="deal-pricing">
                      <span className="deal-final-price">
                        ₹{finalPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                      <span className="deal-mrp-price">
                        ₹{originalPrice.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {/* Stock Alert Tracker */}
                    {p.productStock && Number(p.productStock) <= 15 && (
                      <div className="deal-stock-warn">
                        Only {p.productStock} left in stock — selling fast!
                      </div>
                    )}
                  </div>

                  {/* Card Action Interactive Footer */}
                  <div className="deal-footer">
                    <button className="deal-view-btn">
                      View Deal <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Safety Banner */}
      <div className="deals-trust-footer">
        <div><ShieldCheck size={18} /> Secured ShopEZ Checkouts</div>
        <div>•</div>
        <div>100% Authentic Product Pipeline Assets</div>
      </div>
    </div>
  );
};

export default Deals;