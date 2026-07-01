import { useState, useEffect, useContext, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import {
  ArrowRight, Star, Truck, ShieldCheck, RefreshCw,
  Mail, Phone, MapPin, ShoppingBag, Sparkles,
  ChevronRight, Tag, Zap
} from 'lucide-react';
import { GeneralContext } from '../context/GeneralContext';
import './../styles/HomePage.css';

/* ─── Helpers ────────────────────────────────────────────────── */
const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

/* ─── Fade-in wrapper ────────────────────────────────────────── */
function FadeIn({ children, delay = 0, y = 20 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Section heading ────────────────────────────────────────── */
function SectionHead({ eyebrow, title, sub, center }) {
  return (
    <div style={{ marginBottom: 40, textAlign: center ? 'center' : 'left' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: center ? 'center' : 'flex-start', marginBottom: 10 }}>
        <span style={{ display: 'inline-block', width: 28, height: 2, background: 'linear-gradient(90deg,var(--mg),var(--gold))', borderRadius: 2 }} />
        <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--mg)', letterSpacing: '2.5px', textTransform: 'uppercase' }}>{eyebrow}</span>
        <span style={{ display: 'inline-block', width: 28, height: 2, background: 'linear-gradient(90deg,var(--gold),var(--mg))', borderRadius: 2 }} />
      </div>
      <h2 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 34, fontWeight: 900, color: 'var(--ink)',
        letterSpacing: '-0.5px', lineHeight: 1.15, marginBottom: 10
      }}>{title}</h2>
      {sub && <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.7, maxWidth: center ? 520 : '100%', margin: center ? '0 auto' : 0 }}>{sub}</p>}
    </div>
  );
}

/* ─── Product Card ───────────────────────────────────────────── */
function ProductCard({ prod, onAddToCart, onNavigate }) {
  return (
    <div
      className="hp-prod-card"
      onClick={() => onNavigate(prod._id || prod.id)}
      style={{
        background: 'var(--card)', borderRadius: 22, border: '1px solid var(--border)',
        overflow: 'hidden', display: 'flex', flexDirection: 'column',
        cursor: 'pointer', transition: 'all 0.28s cubic-bezier(0.22,1,0.36,1)',
        boxShadow: '0 4px 16px rgba(59,26,63,0.07)',
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: 240, overflow: 'hidden', background: 'var(--au-pale)' }}>
        {prod.tag && (
          <div style={{
            position: 'absolute', top: 12, left: 12, zIndex: 2,
            background: 'linear-gradient(135deg,var(--mg),var(--mg-deep))',
            color: '#fff', padding: '4px 11px', borderRadius: 20,
            fontSize: 10, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase',
          }}>
            {prod.tag}
          </div>
        )}
        <img
          className="hp-prod-img"
          src={prod.mainImg} alt={prod.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s ease' }}
        />
        {/* hover quick-add overlay */}
        <div style={{
          position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end',
          padding: 14, opacity: 0, transition: 'opacity 0.25s',
          background: 'linear-gradient(to top, rgba(59,26,63,0.6), transparent)',
        }} className="hp-prod-overlay" />
      </div>

      {/* Details */}
      <div style={{ padding: '18px 18px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h4 style={{
          fontSize: 14.5, fontWeight: 800, color: 'var(--ink)',
          lineHeight: 1.35, display: '-webkit-box',
          WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {prod.title}
        </h4>

        <p style={{
          fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.6, flex: 1,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {prod.description || 'Premium quality craftsmanship.'}
        </p>

        {/* Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, background: 'var(--gold-bg)', border: '1px solid rgba(201,147,10,0.2)', padding: '3px 8px', borderRadius: 20 }}>
            <Star size={11} fill="var(--gold-lt)" color="var(--gold)" />
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--gold)' }}>{prod.rating}</span>
          </div>
          <span style={{ fontSize: 11, color: 'var(--muted)' }}>({prod.reviews || ''} reviews)</span>
        </div>

        {/* Price + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
          <div>
            <span style={{ fontSize: 20, fontWeight: 900, color: 'var(--au)', letterSpacing: '-0.5px' }}>
              {formatINR(prod.price)}
            </span>
            {prod.originalPrice && (
              <span style={{ fontSize: 12, color: 'var(--muted)', textDecoration: 'line-through', marginLeft: 6 }}>
                {formatINR(prod.originalPrice)}
              </span>
            )}
          </div>
          <button
            className="hp-cart-btn"
            onClick={(e) => { e.stopPropagation(); onAddToCart(e, prod); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 5,
              background: 'var(--au-soft)', border: '1px solid var(--border)',
              color: 'var(--au-mid)', padding: '8px 14px', borderRadius: 12,
              fontWeight: 700, fontSize: 12.5, cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            <ShoppingBag size={13} /> Add
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─────────────────────────────────────────── */
export default function HomePage() {
  const { showNotification, setCartCount } = useContext(GeneralContext);
  const navigate = useNavigate();

  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = [
    { name: 'Electronics', items: '1.2k+ Items', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=70', icon: '⚡' },
    { name: 'Fashion', items: '4.5k+ Items', image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=70', icon: '👗' },
    { name: 'Home Decor', items: '800+ Items', image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&auto=format&fit=crop&q=70', icon: '🏠' },
    { name: 'Fitness', items: '600+ Items', image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=70', icon: '💪' },
  ];

  const values = [
    { icon: <Truck size={22} />, title: 'Free Delivery', desc: 'On all orders over ₹4,000', accent: 'var(--mg)' },
    { icon: <ShieldCheck size={22} />, title: 'Secure Payments', desc: '256-bit SSL encryption', accent: 'var(--gold)' },
    { icon: <RefreshCw size={22} />, title: '30-Day Returns', desc: 'Hassle-free exchanges', accent: 'var(--au-mid)' },
    { icon: <Zap size={22} />, title: 'Express Shipping', desc: 'Delivered in 24–48 hours', accent: 'var(--mg-deep)' },
  ];

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:6001/api/products/fetch-products').then(r => r.ok ? r.json() : []),
      fetch('http://localhost:6001/api/products/fetch-feedbacks').then(r => r.ok ? r.json() : {})
    ])
      .then(([productsData, feedbacksResponse]) => {
        const products = Array.isArray(productsData) ? productsData : [];

        // Extract the array from the backend envelope wrapper safely
        const feedbacks = feedbacksResponse && Array.isArray(feedbacksResponse.data)
          ? feedbacksResponse.data
          : [];

        // 2. Map ratings out by product ID
        const feedbackStats = {};
        feedbacks.forEach(fb => {
          const pId = fb.productId;
          if (!pId) return;

          if (!feedbackStats[pId]) {
            feedbackStats[pId] = { totalRating: 0, count: 0 };
          }
          feedbackStats[pId].totalRating += (Number(fb.rating) || 0);
          feedbackStats[pId].count += 1;
        });

        // 3. Attach computed stats onto product clones
        const enrichedProducts = products.map(prod => {
          const id = prod._id || prod.id;
          const stats = feedbackStats[id];

          const reviewCount = stats ? stats.count : 0;
          const avgRating = stats && stats.count > 0
            ? parseFloat((stats.totalRating / stats.count).toFixed(1))
            : 0;

          return {
            ...prod,
            rating: avgRating,
            reviews: reviewCount
          };
        });

        // 4. Sort products cleanly by Rating descending (using review quantity as tie-breaker)
        const sortedTrending = enrichedProducts.sort((a, b) => {
          const scoreA = (a.rating * 10) + a.reviews;
          const scoreB = (b.rating * 10) + b.reviews;
          return scoreB - scoreA;
        });

        // 5. Update component state hooks
        setTrendingProducts(sortedTrending.slice(0, 4));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Handle Add to Cart
  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    if (!localStorage.getItem('token')) {
      showNotification?.('Please log in to add items to your cart.', 'warning');
      navigate('/auth'); return;
    }
    const response = fetch('http://localhost:6001/api/cart/add-to-cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({
        userId: localStorage.getItem('userId'),
        productId: product._id,
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        size: product.sizes?.[0] || 'M', // Default to 'M' if sizes array is empty
        price: product.price,
        discount: product.discount || 0,
        quantity: 1
      })
    });
    response.then(res => {
      if (res.ok) {
        setCartCount?.(p => p + 1);
        showNotification?.(`${product.title} added to cart!`, 'success');
      } else {
        res.json().then(data => {
          const errorMsg = data?.message || 'Failed to add item to cart.';
          showNotification?.(errorMsg, 'error');
        });
      }
    });
  };


  return (
    <div style={{ minHeight: '100vh', background: 'var(--surface)', color: 'var(--ink)', fontFamily: "'Inter',sans-serif" }}>

      {/* ── ANNOUNCEMENT BANNER ── */}
      <div style={{
        background: 'linear-gradient(90deg, var(--au), var(--au-mid), var(--mg-deep), var(--au-mid), var(--au))',
        backgroundSize: '200% 100%', animation: 'gradShift 8s ease infinite',
        color: '#fff', padding: '11px 0', overflow: 'hidden',
      }}>
        <div className="hp-banner-marquee" style={{ display: 'inline-flex', gap: 0 }}>
          {[...Array(2)].map((_, k) => (
            <span key={k} style={{ display: 'inline-flex', alignItems: 'center', gap: 32, paddingRight: 32, fontSize: 12.5, fontWeight: 600, letterSpacing: '0.5px' }}>
              {['✦  Free shipping over ₹4,000  ✦  Use code SHOPEZ50 for 50% off  ✦  New arrivals every Friday  ✦  30-day hassle-free returns',].map((t, i) => <span key={i}>{t}</span>)}
            </span>
          ))}
        </div>
      </div>

      {/* ── HERO ── */}
      <section style={{ padding: '56px 32px 64px', maxWidth: 1340, margin: '0 auto' }}>
        <div className="hp-hero-grid" style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr',
          gap: 0, borderRadius: 32, overflow: 'hidden',
          minHeight: 560,
          background: 'linear-gradient(135deg, var(--au) 0%, var(--au-mid) 45%, #7b1f5e 75%, var(--mg-deep) 100%)',
          position: 'relative',
          boxShadow: '0 32px 80px rgba(59,26,63,0.25)',
        }}>
          {/* ambient blobs */}
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', top: -80, right: 120, width: 320, height: 320, borderRadius: '50%', background: 'rgba(240,192,64,0.12)', filter: 'blur(60px)' }} />
            <div style={{ position: 'absolute', bottom: -40, left: 80, width: 260, height: 260, borderRadius: '50%', background: 'rgba(192,24,108,0.18)', filter: 'blur(50px)' }} />
          </div>

          {/* Left: copy */}
          <div className="hp-hero-copy" style={{ padding: '72px 64px', display: 'flex', flexDirection: 'column', justifyContent: 'center', position: 'relative', zIndex: 2 }}>
            <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(240,192,64,0.15)', border: '1px solid rgba(240,192,64,0.3)', borderRadius: 20, padding: '5px 14px', marginBottom: 22 }}>
                <Sparkles size={13} color="var(--gold-lt)" />
                <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--gold-lt)', letterSpacing: '2px', textTransform: 'uppercase' }}>Summer Collection 2026</span>
              </div>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
              style={{
                fontFamily: "'Playfair Display',serif",
                fontSize: 54, fontWeight: 900, color: '#fff',
                lineHeight: 1.08, letterSpacing: '-1px', marginBottom: 22,
              }}
            >
              Redefine Your<br />
              <span style={{
                background: 'linear-gradient(135deg, var(--gold-lt), #ffb347)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                fontStyle: 'italic',
              }}>Modern Style.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
              style={{ fontSize: 16, color: 'rgba(255,255,255,0.75)', lineHeight: 1.75, marginBottom: 36, maxWidth: 400 }}
            >
              Curated premium pieces tailored to your lifestyle — quality materials meeting effortless aesthetics.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
              style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}
            >
              <button
                className="hp-hero-cta"
                onClick={() => navigate('/products')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  background: 'linear-gradient(135deg, var(--mg), var(--mg-deep))',
                  color: '#fff', border: 'none', padding: '16px 30px',
                  borderRadius: 14, fontWeight: 800, fontSize: 14.5,
                  cursor: 'pointer', boxShadow: '0 8px 24px var(--mg-glow)',
                  transition: 'all 0.25s', letterSpacing: '0.2px',
                }}
              >
                Shop the Collection <ArrowRight size={17} />
              </button>

              <button
                onClick={() => navigate('/deals')}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(8px)',
                  color: '#fff', border: '1px solid rgba(255,255,255,0.22)',
                  padding: '16px 28px', borderRadius: 14, fontWeight: 700,
                  fontSize: 14, cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                <Tag size={15} /> View Deals
              </button>
            </motion.div>

            {/* trust pills */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
              style={{ display: 'flex', gap: 16, marginTop: 36, flexWrap: 'wrap' }}
            >
              {['10k+ Customers', '4.8★ Rated', 'Free Returns'].map(t => (
                <span key={t} style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.6)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--gold-lt)', display: 'inline-block' }} />
                  {t}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Right: image */}
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.15 }}
            className="hp-hero-img"
            style={{ position: 'relative', overflow: 'hidden' }}
          >
            <img
              src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&auto=format&fit=crop&q=80"
              alt="Hero"
              style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.88) contrast(1.05)' }}
            />
            {/* image gradient blend */}
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, var(--au) 0%, transparent 35%)' }} />

            {/* floating stat card */}
            <motion.div
              animate={{ y: [0, -8, 0] }} transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
              style={{
                position: 'absolute', bottom: 36, right: 28,
                background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 16, padding: '14px 20px',
                display: 'flex', alignItems: 'center', gap: 12,
              }}
            >
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'linear-gradient(135deg,var(--mg),var(--mg-deep))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShoppingBag size={18} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: 600 }}>Orders today</div>
                <div style={{ fontSize: 20, fontWeight: 900, color: '#fff' }}>2,847</div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── VALUES STRIP ── */}
      <section style={{ padding: '0 32px 72px', maxWidth: 1340, margin: '0 auto' }}>
        <div className="hp-values-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16 }}>
          {values.map((v, i) => (
            <FadeIn key={i} delay={i * 0.07}>
              <div
                className="hp-val-card"
                style={{
                  background: 'var(--card)', border: '1px solid var(--border)',
                  borderRadius: 18, padding: '20px 22px',
                  display: 'flex', alignItems: 'center', gap: 14,
                  boxShadow: '0 2px 10px rgba(59,26,63,0.06)',
                  transition: 'all 0.25s',
                }}
              >
                <div style={{
                  width: 46, height: 46, borderRadius: 12, flexShrink: 0,
                  background: `${v.accent}15`, border: `1px solid ${v.accent}28`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: v.accent,
                }}>
                  {v.icon}
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink)', marginBottom: 2 }}>{v.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{v.desc}</div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── CATEGORIES ── */}
      <section style={{ padding: '0 32px 80px', maxWidth: 1340, margin: '0 auto' }}>
        <FadeIn>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 36 }}>
            <SectionHead
              eyebrow="Browse"
              title="Shop by Category"
              sub="Curated collections for every lifestyle."
            />
            <button
              onClick={() => navigate('/products')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--mg)', fontWeight: 700, fontSize: 13, cursor: 'pointer', paddingBottom: 4 }}
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
        </FadeIn>

        <div className="hp-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 18 }}>
          {categories.map((cat, i) => (
            <FadeIn key={i} delay={i * 0.08}>
              <div
                className="hp-cat-card"
                onClick={() => navigate(`/products?category=${cat.name}`)}
                style={{ position: 'relative', height: 280, borderRadius: 22, overflow: 'hidden', cursor: 'pointer', boxShadow: '0 6px 24px rgba(59,26,63,0.10)' }}
              >
                <img
                  className="hp-cat-img"
                  src={cat.image} alt={cat.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.45s cubic-bezier(0.22,1,0.36,1)' }}
                />
                <div
                  className="hp-cat-overlay"
                  style={{
                    position: 'absolute', inset: 0,
                    background: 'linear-gradient(to top, rgba(59,26,63,0.85) 0%, rgba(59,26,63,0.2) 60%, transparent 100%)',
                    transition: 'background 0.35s',
                  }}
                />
                {/* content */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '20px 20px 22px' }}>
                  <div style={{ fontSize: 22, marginBottom: 6 }}>{cat.icon}</div>
                  <h4 style={{ fontSize: 17, fontWeight: 900, color: '#fff', margin: '0 0 3px', letterSpacing: '-0.2px' }}>{cat.name}</h4>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)' }}>{cat.items}</span>
                    <div style={{
                      width: 28, height: 28, borderRadius: 8,
                      background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <ArrowRight size={13} color="#fff" />
                    </div>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── TRENDING PRODUCTS ── */}
      <section style={{ padding: '0 32px 80px', maxWidth: 1340, margin: '0 auto' }}>
        <FadeIn>
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 36 }}>
            <SectionHead
              eyebrow="Trending"
              title="Most Popular Right Now"
              sub="The products our community loves most this week."
            />
            <button
              onClick={() => navigate('/products')}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: 'var(--mg)', fontWeight: 700, fontSize: 13, cursor: 'pointer', paddingBottom: 4 }}
            >
              View all <ChevronRight size={14} />
            </button>
          </div>
        </FadeIn>

        {loading ? (
          <div className="hp-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 22 }}>
            {[0, 1, 2, 3].map(i => <div key={i} className="hp-skeleton" style={{ height: 380 }} />)}
          </div>
        ) : (
          <div className="hp-grid-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 22 }}>
            {trendingProducts.map((prod, i) => (
              <FadeIn key={prod._id || prod.id} delay={i * 0.07}>
                <ProductCard
                  prod={prod}
                  onAddToCart={handleAddToCart}
                  onNavigate={(id) => navigate(`/product/${id}`)}
                />
              </FadeIn>
            ))}
          </div>
        )}
      </section>

      {/* ── FULL-WIDTH PROMO BANNER ── */}
      <section style={{ padding: '0 32px 80px', maxWidth: 1340, margin: '0 auto' }}>
        <FadeIn>
          <div style={{
            borderRadius: 28, overflow: 'hidden',
            background: 'linear-gradient(135deg, var(--au) 0%, var(--au-mid) 40%, var(--mg-deep) 80%, var(--mg) 100%)',
            padding: '56px 72px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            position: 'relative', boxShadow: '0 24px 60px rgba(59,26,63,0.22)',
          }}>
            {/* blobs */}
            <div style={{ position: 'absolute', top: -60, right: 200, width: 300, height: 300, borderRadius: '50%', background: 'rgba(240,192,64,0.10)', filter: 'blur(50px)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: -40, left: 200, width: 220, height: 220, borderRadius: '50%', background: 'rgba(192,24,108,0.15)', filter: 'blur(40px)', pointerEvents: 'none' }} />

            <div style={{ position: 'relative', zIndex: 2 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--gold-lt)', letterSpacing: '2.5px', textTransform: 'uppercase', marginBottom: 12 }}>Limited Time Offer</div>
              <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: 40, fontWeight: 900, color: '#fff', lineHeight: 1.12, letterSpacing: '-0.5px', marginBottom: 10 }}>
                Up to 50% Off<br />
                <span style={{ fontStyle: 'italic', color: 'var(--gold-lt)' }}>Summer Essentials</span>
              </h2>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', lineHeight: 1.65, maxWidth: 420 }}>
                Exclusive deals on handpicked premium items. Offer ends Sunday at midnight.
              </p>
            </div>

            <div style={{ position: 'relative', zIndex: 2, flexShrink: 0 }}>
              <div style={{ background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: 20, padding: '24px 28px', textAlign: 'center', marginBottom: 20 }}>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 700, marginBottom: 4 }}>Use code</div>
                <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--gold-lt)', letterSpacing: '2px' }}>SHOPEZ50</div>
              </div>
              <button
                onClick={() => navigate('/products')}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  background: 'linear-gradient(135deg,var(--gold),#b8780a)',
                  color: 'var(--au)', border: 'none', padding: '15px 28px',
                  borderRadius: 14, fontWeight: 900, fontSize: 14,
                  cursor: 'pointer', boxShadow: '0 8px 24px rgba(201,147,10,0.35)',
                  letterSpacing: '0.3px',
                }}
              >
                Claim Offer <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </FadeIn>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{
        background: 'linear-gradient(180deg, var(--au) 0%, #1a0520 100%)',
        color: 'rgba(255,255,255,0.6)', marginTop: 0,
      }}>
        {/* top footer */}
        <div className="hp-footer-grid" style={{ maxWidth: 1340, margin: '0 auto', padding: '72px 32px 48px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 56, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>

          {/* Brand */}
          <div>
            <div style={{ marginBottom: 20 }}>
              <span style={{
                fontFamily: "'Playfair Display',serif",
                fontSize: 28, fontWeight: 900, color: '#fff', letterSpacing: '-0.5px'
              }}>Shopéz</span>
              <span style={{ display: 'block', fontSize: 10, fontWeight: 800, color: 'var(--gold)', letterSpacing: '3px', textTransform: 'uppercase', marginTop: 2 }}>Premium Marketplace</span>
            </div>
            <p style={{ fontSize: 13.5, lineHeight: 1.75, maxWidth: 280, marginBottom: 28 }}>
              Elevating modern e-commerce since 2026. Curated premium goods for people who care about quality and aesthetics.
            </p>
            {/* social icons placeholder */}
            <div style={{ display: 'flex', gap: 10 }}>
              {['𝕏', 'in', 'f', '▶'].map((icon, i) => (
                <div key={i} style={{
                  width: 36, height: 36, borderRadius: 10,
                  background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, color: 'rgba(255,255,255,0.7)', cursor: 'pointer',
                }}>
                  {icon}
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          {[
            {
              head: 'Shop',
              links: ['New Arrivals', 'Best Sellers', 'Flash Sale', 'Gift Cards', 'All Products']
            },
            {
              head: 'Support',
              links: ['Track Order', 'Returns', 'Shipping Info', 'Size Guide', 'FAQ']
            },
          ].map(({ head, links }) => (
            <div key={head}>
              <h4 style={{ fontSize: 13, fontWeight: 800, color: '#fff', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 20 }}>{head}</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {links.map(l => (
                  <a
                    key={l}
                    href="#"
                    className="hp-footer-link"
                    style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.55)', textDecoration: 'none', transition: 'all 0.2s', paddingLeft: 0 }}
                  >
                    {l}
                  </a>
                ))}
              </div>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h4 style={{ fontSize: 13, fontWeight: 800, color: '#fff', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 20 }}>Contact</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { icon: <MapPin size={14} />, text: '100 Commerce Way, New York' },
                { icon: <Mail size={14} />, text: 'support@shopez.io' },
                { icon: <Phone size={14} />, text: '+1 (555) 019-2834' },
              ].map(({ icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: 'rgba(255,255,255,0.55)' }}>
                  <span style={{ color: 'var(--gold)', flexShrink: 0 }}>{icon}</span>
                  {text}
                </div>
              ))}
            </div>

            {/* newsletter */}
            <div style={{ marginTop: 28 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.7)', marginBottom: 10 }}>Newsletter</div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  placeholder="your@email.com"
                  style={{
                    flex: 1, padding: '10px 13px', borderRadius: 10,
                    background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.14)',
                    color: '#fff', fontSize: 12, fontFamily: "'Inter',sans-serif",
                    outline: 'none',
                  }}
                />
                <button style={{
                  background: 'linear-gradient(135deg,var(--mg),var(--mg-deep))',
                  border: 'none', borderRadius: 10, padding: '10px 14px',
                  cursor: 'pointer', color: '#fff', display: 'flex', alignItems: 'center',
                }}>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* bottom bar */}
        <div style={{ maxWidth: 1340, margin: '0 auto', padding: '20px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <span style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.35)' }}>
            © 2026 Shopéz Inc. All rights reserved. Built with React & ❤
          </span>
          <div style={{ display: 'flex', gap: 20 }}>
            {['Privacy Policy', 'Terms of Service', 'Cookie Settings'].map(l => (
              <a key={l} href="#" style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', textDecoration: 'none' }}>{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}