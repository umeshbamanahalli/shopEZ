import { useState, useEffect, useContext, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, ShoppingBag, ArrowLeft, User, CheckCircle,
  Calendar, X, Upload, ImagePlus, Trash2, Package, Minus,
  Plus,
} from 'lucide-react';
import { GeneralContext } from '../../context/GeneralContext';
import '../../styles/IndividualProduct.css';

/* ── Helpers ──────────────────────────────────────────────── */
const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);

const fileToDataUrl = (file) =>
  new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(file);
  });

const renderStars = (rating, size = 13) =>
  [...Array(5)].map((_, i) => (
    <Star
      key={i} size={size} strokeWidth={1.5}
      fill={i < Math.round(rating) ? 'var(--gold-lt)' : 'none'}
      color={i < Math.round(rating) ? 'var(--gold)' : 'var(--border)'}
    />
  ));

/* ── StarPicker ───────────────────────────────────────────── */
function StarPicker({ value, hover, onSet, onHover, onLeave }) {
  const labels = ['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'];
  const active = hover || value;

  return (
    <div className="ip-star-picker">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n} type="button"
          className="ip-star-btn"
          onClick={() => onSet(n)}
          onMouseEnter={() => onHover(n)}
          onMouseLeave={onLeave}
        >
          <Star
            size={32} strokeWidth={1.5}
            fill={active >= n ? 'var(--gold-lt)' : 'none'}
            color={active >= n ? 'var(--gold)' : 'var(--border)'}
          />
        </button>
      ))}
      <AnimatePresence mode="wait">
        <motion.span
          key={active}
          className="ip-star-label"
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.15 }}
        >
          {labels[active]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/* ── ImageDropZone ────────────────────────────────────────── */
function ImageDropZone({ images, onAdd, onRemove, max = 3 }) {
  const fileRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const processFiles = useCallback(async (files) => {
    const remaining = max - images.length;
    const toProcess = Array.from(files).slice(0, remaining);
    for (const f of toProcess) {
      if (!f.type.startsWith('image/')) continue;
      const dataUrl = await fileToDataUrl(f);
      onAdd(dataUrl, f.name);
    }
  }, [images.length, max, onAdd]);

  const onDrop = useCallback(async (e) => {
    e.preventDefault();
    setDragging(false);
    await processFiles(e.dataTransfer.files);
  }, [processFiles]);

  const onPick = useCallback(async (e) => {
    if (e.target.files) await processFiles(e.target.files);
    e.target.value = '';
  }, [processFiles]);

  const full = images.length >= max;

  return (
    <div>
      {!full && (
        <div
          className={`ip-drop-zone${dragging ? ' drag-over' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          onClick={() => fileRef.current?.click()}
        >
          <div className="ip-drop-icon">
            <ImagePlus size={20} color="var(--mg)" />
          </div>
          <div className="ip-drop-text">
            <div className="ip-drop-text__primary">
              Drop images here or{' '}
              <span className="ip-drop-text__link">browse</span>
            </div>
            <div className="ip-drop-text__secondary">
              PNG, JPG, WEBP · max {max} photos
            </div>
          </div>
          <input
            ref={fileRef} type="file" accept="image/*"
            multiple style={{ display: 'none' }}
            onChange={onPick}
          />
        </div>
      )}

      {images.length > 0 && (
        <div className="ip-thumbs">
          {images.map((img, i) => (
            <motion.div
              key={i}
              className="ip-thumb"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <img src={img.url} alt={img.name} />
              <button
                type="button"
                className="ip-thumb__del"
                onClick={() => onRemove(i)}
              >
                <Trash2 size={16} color="#fff" />
              </button>
            </motion.div>
          ))}

          {Array.from({ length: max - images.length }).map((_, i) => (
            <div
              key={`slot-${i}`}
              className="ip-thumb-slot"
              onClick={() => !full && fileRef.current?.click()}
            >
              <Upload size={16} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── RatingBar ────────────────────────────────────────────── */
function RatingBar({ label, count, total }) {
  const pct = total ? (count / total) * 100 : 0;
  return (
    <div className="ip-rating-bar">
      <span className="ip-rating-bar__label">{label}</span>
      <Star size={11} fill="var(--gold)" color="var(--gold)" />
      <div className="ip-rating-bar__track">
        <motion.div
          className="ip-rating-bar__fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      <span className="ip-rating-bar__count">{count}</span>
    </div>
  );
}

/* ── ReviewCard ───────────────────────────────────────────── */
function ReviewCard({ rev, index }) {
  const [lightbox, setLightbox] = useState(null);
  const imgs = rev.images || rev.productImages || [];

  return (
    <>
      <motion.div
        className="ip-review-card"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05, duration: 0.3 }}
      >
        <div className="ip-review-header">
          <div className="ip-review-author">
            <div className="ip-avatar">
              <User size={15} color="var(--mg)" />
            </div>
            <div>
              <div className="ip-author-name">
                {rev.username || rev.userId || 'Verified Buyer'}
                <CheckCircle size={12} color="#22c55e" />
              </div>
              <div className="ip-author-date">
                <Calendar size={10} />
                {rev.date || 'Recent'}
              </div>
            </div>
          </div>

          <div className="ip-review-stars">
            {renderStars(rev.rating || 0, 12)}
            <span className="ip-review-stars__score">
              {(rev.rating || 0).toFixed(1)}
            </span>
          </div>
        </div>

        <p className="ip-review-comment">
          {rev.comment || rev.description}
        </p>

        {imgs.length > 0 && (
          <div className="ip-review-images">
            {imgs.map((src, i) => (
              <div
                key={i}
                className="ip-review-img"
                onClick={() => setLightbox(src)}
              >
                <img src={src} alt="review" />
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="ip-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(null)}
          >
            <motion.img
              className="ip-lightbox__img"
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
              src={lightbox}
              alt="full"
            />
            <button className="ip-lightbox__close" onClick={() => setLightbox(null)}>
              <X size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── MAIN COMPONENT ───────────────────────────────────────── */
export default function IndividualProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showNotification, setCartCount, submitFeedback } = useContext(GeneralContext);

  const [username, setUsername] = useState('');
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [relproducts, setRelProducts] = useState([]);

  const [feedmsg, setFeedmsg] = useState('');
  const [feedrating, setFeedrating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [attachedImages, setAttachedImages] = useState([]);
  const [submitting, setSubmitting] = useState(false);

const [qty,setQty] = useState(1);

  const [expanded, setExpanded] = useState(false);

  const maxLength = 120;

  /* ── Data fetching ────────────────────────────────────── */
  useEffect(() => {
    const run = async () => {
      try {
        const res = await fetch(`http://localhost:6001/api/products/fetch-product-details/${id}`);
        if (!res.ok) {
          showNotification?.('Product not found.', 'error');
          navigate('/');
          return;
        }
        setProduct(await res.json());

        // //////////////////////////////
        const relProductRes = await fetch(`http://localhost:6001/api/products/fetch-products`);

        if (!relProductRes.ok) {
          showNotification?.('Product not found.', 'error');
          navigate('/');
          return;
        }

        // Correct native fetch parsing method
        const data = await relProductRes.json();

        // Ensure you received actual products before updating state
        if (data) {
          setRelProducts(data.products || data); // Accounts for both { products: [...] } or straight array responses
          console.log("related products received:", data);
        } else {
          showNotification?.('Failed to process related products data.', 'error');
        }

        /////////////////////////////
        const uid = localStorage.getItem('userId');
        const tok = localStorage.getItem('token');
        if (uid && tok) {
          try {
            const ur = await fetch(`http://localhost:6001/api/users/fetch-users/${uid}`, {
              headers: { Authorization: `Bearer ${tok}`, 'Content-Type': 'application/json' },
            });
            if (ur.ok) { const ud = await ur.json(); setUsername(ud.username); }
          } catch (err) { console.error(err); }
        }

        try {
          const fr = await fetch(`http://localhost:6001/api/products/${id}/feedbacks`);
          if (fr.ok) { const fd = await fr.json(); setReviews(fd.feedbacks || fd); }
        } catch (err) { console.error(err); }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [id, navigate, showNotification]);

  /* ── Image handlers ───────────────────────────────────── */
  const handleAddImage = useCallback((url, name) => {
    setAttachedImages((prev) => prev.length < 3 ? [...prev, { url, name }] : prev);
  }, []);

  const handleRemoveImage = useCallback((idx) => {
    setAttachedImages((prev) => prev.filter((_, i) => i !== idx));
  }, []);

  /* ── Add to Cart ──────────────────────────────────────── */
  const handleAddToCart = (e) => {
    e.stopPropagation();
    if (!localStorage.getItem('token')) {
      showNotification?.('Please log in to add items to your cart.', 'warning');
      navigate('/auth');
      return;
    }
    fetch('http://localhost:6001/api/cart/add-to-cart', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        userId: localStorage.getItem('userId'),
        productId: product._id,
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        size: product.sizes?.[0] || 'M',
        price: product.price,
        discount: product.discount || 0,
        quantity: qty,
      }),
    }).then((res) => {
      if (res.ok) {
        setCartCount?.((p) => p + 1);
        showNotification?.(`${product.title} added to cart!`, 'success');
      } else {
        res.json().then((data) => {
          showNotification?.(data?.message || 'Failed to add item to cart.', 'error');
        });
      }
    });
  };

  /* ── Submit review ────────────────────────────────────── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!localStorage.getItem('token')) {
      showNotification?.('Please sign in to leave a review.', 'warning');
      navigate('/auth');
      return;
    }
    if (!feedmsg.trim()) { showNotification?.('Review cannot be blank.', 'error'); return; }

    setSubmitting(true);
    try {
      await submitFeedback?.({
        rating: feedrating,
        comment: feedmsg,
        productId: id,
        images: attachedImages.map((i) => i.url),
        username: username || 'Anonymous Shopper',
      });
      setFeedmsg('');
      setFeedrating(5);
      setAttachedImages([]);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Derived stats ────────────────────────────────────── */
  const avg = reviews.length
    ? (reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length).toFixed(1)
    : (product?.rating || 0);

  const starDist = [5, 4, 3, 2, 1].map((n) => ({
    label: n,
    count: reviews.filter((r) => Math.round(r.rating) === n).length,
  }));

  const PANEL_H = 640;

  /* ── States ───────────────────────────────────────────── */
  if (loading) return (
    <div className="ip-loading">
      <div className="ip-spinner" />
      <span className="ip-loading-text">Loading product…</span>
    </div>
  );

  if (!product) return (
    <div className="ip-error">Product could not be retrieved.</div>

  );

  /* ── Render ───────────────────────────────────────────── */
  return (
    <div className="ip-page">

      {/* Back */}
      <motion.button
        className="ip-back"
        whileHover={{ x: -3 }}
        onClick={() => navigate(-1)}
      >
        <ArrowLeft size={15} /> Back to Catalog
      </motion.button>

      {/* ── Hero ── */}
      <div className="ip-hero">

        <div >
          {/* Image */}
          <div className="ip-image-wrap">
            <img src={product.mainImg} alt={product.title} />
            <div className="ip-chip ip-chip--category">
              {product.category || 'Premium'}
            </div>
            <div className="ip-chip ip-chip--rating">
              <Star size={13} fill="var(--gold-lt)" color="var(--gold-lt)" />
              {avg}
            </div>
          </div>
          {/* 
      <div className='product-carousel'>
        {product?.carousel?.length ? (
          product.carousel.map((c, index) => (
            <img key={index} src={c} alt={`Product ${index + 1}`} />
          ))
        ) : (
          <p>No images available.</p>
        )}
      </div> */}
        </div>


        {/* Info */}
        <div className="ip-info">
          <span className="ip-eyebrow">{product.category || 'ShopEZ Exclusive'}</span>

          <h1 className="ip-title">{product.title}</h1>

          <div className="ip-rating-row">
            <div className="ip-stars-badge">
              {renderStars(avg, 14)}
              <span className="ip-badge-score">{avg}</span>
            </div>
            <span className="ip-review-count">
              {reviews.length} review{reviews.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="ip-price-row">
            <span className="ip-price">{formatINR(product.price)}</span>
            {product.originalPrice && (
              <span className="ip-price-original">{formatINR(product.originalPrice)}</span>
            )}
          </div>

          {/* --------Description----- */}

          <p className="ip-description">
            {expanded || product.description.length <= maxLength
              ? product.description
              : `${product.description.slice(0, maxLength)}...`}

            {product.description.length > maxLength && (
              <span
                className="read-more"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? " Read Less" : " Read More"}
              </span>
            )}
          </p>

          <div className="ip-quantity-selector" >
            <button onClick={() => setQty(Math.max(1, qty - 1))}>
              <Minus />
            </button>
            <span><p>{qty}</p></span>
            <button onClick={() => setQty(qty + 1)}>
              <Plus />
            </button>
          </div>

          <div className="ip-divider-gold" />
          <motion.button
            className="ip-cart-btn"
            whileTap={{ scale: 0.97 }}
            onClick={handleAddToCart}
          >
            <ShoppingBag size={18} /> Add to Cart
          </motion.button>
        </div>
      </div>

      {/* ── Section divider ── */}
      <div className="ip-section-divider">
        <div className="ip-section-divider__line" />
        <span className="ip-section-divider__ornament">✦</span>
        <span className="ip-section-divider__label">Reviews & Ratings</span>
        <span className="ip-section-divider__ornament">✦</span>
        <div className="ip-section-divider__line" />
      </div>

      {/* ── Reviews grid ── */}
      <div className="ip-reviews-grid">

        {/* Overview sidebar */}
        <div className="ip-panel" style={{ height: PANEL_H }}>
          <div className="ip-panel__head">
            <span className="ip-panel__head-dot" />
            <span className="ip-panel__head-title">Overview</span>
          </div>
          <div className="ip-overview-body">
            <div className="ip-overview-score">
              <div className="ip-overview-score__number">{avg}</div>
              <div className="ip-overview-score__stars">{renderStars(avg, 15)}</div>
              <div className="ip-overview-score__count">
                {reviews.length} total review{reviews.length !== 1 ? 's' : ''}
              </div>
            </div>

            <div className="ip-rating-bars">
              {starDist.map(({ label, count }) => (
                <RatingBar key={label} label={label} count={count} total={reviews.length} />
              ))}
            </div>

            <div className="ip-verified-badge">
              <CheckCircle size={16} color="#22c55e" />
              <div className="ip-verified-badge__text">
                All reviews are from verified purchasers
              </div>
            </div>
          </div>
        </div>

        {/* Write review */}
        <div className="ip-panel" style={{ height: PANEL_H }}>
          <div className="ip-panel__head">
            <span className="ip-panel__head-dot" />
            <span className="ip-panel__head-title">Write a Review</span>
            <span className="ip-panel__head-right">Verified Purchase</span>
          </div>

          <div className="ip-scroll">
            <form onSubmit={handleSubmit} className="ip-form">

              <div className="ip-field">
                <label className="ip-label">Your Rating</label>
                <StarPicker
                  value={feedrating}
                  hover={hoverRating}
                  onSet={setFeedrating}
                  onHover={setHoverRating}
                  onLeave={() => setHoverRating(0)}
                />
              </div>

              <div className="ip-field">
                <label className="ip-label">Your Experience</label>
                <textarea
                  className="ip-textarea"
                  rows={5}
                  placeholder="Describe quality, fit, delivery speed…"
                  value={feedmsg}
                  onChange={(e) => setFeedmsg(e.target.value)}
                />
              </div>

              <div className="ip-field">
                <label className="ip-label">
                  Attach Photos
                  <span className="ip-label__hint">optional · max 3</span>
                </label>
                <ImageDropZone
                  images={attachedImages}
                  onAdd={handleAddImage}
                  onRemove={handleRemoveImage}
                />
              </div>

              <motion.button
                type="submit"
                className="ip-submit"
                whileTap={{ scale: 0.97 }}
                disabled={submitting}
              >
                {submitting ? (
                  <><div className="ip-spinner-sm" /> Submitting…</>
                ) : (
                  <><Upload size={15} /> Post Review</>
                )}
              </motion.button>
            </form>
          </div>
        </div>

        {/* Reviews stream */}
        <div className="ip-panel" style={{ height: PANEL_H }}>
          <div className="ip-panel__head">
            <span className="ip-panel__head-dot" />
            <span className="ip-panel__head-title">Community Reviews</span>
            <span className="ip-panel__head-badge">{reviews.length}</span>
          </div>

          {reviews.length === 0 ? (
            <div className="ip-empty-state">
              <div className="ip-empty-icon">
                <Package size={22} color="var(--muted)" />
              </div>
              <div className="ip-empty-title">No reviews yet</div>
              <div className="ip-empty-text">
                Be the first to share your experience with this product.
              </div>
            </div>
          ) : (
            <div className="ip-scroll">
              <div className="ip-reviews-body">
                <AnimatePresence>
                  {reviews.map((rev, idx) => (
                    <ReviewCard key={rev._id || idx} rev={rev} index={idx} />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="related-products-section">
        <h2 className="related-products-title">Related Products</h2>

        <div className="related-products-grid">
          {relproducts
            .filter((r) => r.category === product.category && (r._id || r.id) !== (product._id || product.id))
            .map((r) => {
              const displayImg = r.mainImg || r.imageUrl || r.productMainImg;
              const hasDiscount = r.discount > 0;
              const finalPrice = hasDiscount ? r.price * (1 - r.discount / 100) : r.price;

              return (
                <div key={r._id || r.id} className="related-product-card">
                  <div className="related-card-image-wrapper">
                    {displayImg ? (
                      <img src={displayImg} alt={r.title || r.name} className="related-card-img" />
                    ) : (
                      <div className="related-card-img-placeholder">No Image Available</div>
                    )}
                    {hasDiscount && <span className="related-discount-badge">-{r.discount}%</span>}
                  </div>

                  <div className="related-card-details">
                    <span className="related-card-category">{r.category}</span>
                    <h4 className="related-card-name">{r.title || r.name}</h4>

                    <div className="related-card-price-row">
                      <span className="related-current-price">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(finalPrice)}
                      </span>
                      {hasDiscount && (
                        <span className="related-original-price">
                          {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(r.price)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          }
        </div>
      </div>
    </div>
  );
}