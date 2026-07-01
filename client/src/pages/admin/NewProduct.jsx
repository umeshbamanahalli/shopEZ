import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

import ImagePicker from '../../components/ImagePicker';

import { useParams, useNavigate } from 'react-router-dom';
import {
  PlusCircle, Edit3, Image as ImageIcon, SlidersHorizontal,
  Tag, DollarSign, Package, Percent, AlignLeft, CheckCircle,
  X, Upload, Eye, ChevronDown,
} from 'lucide-react';
import '../../styles/NewProduct.css';

/* ── Constants ───────────────────────────────────────────────── */
const CATEGORIES = [
  { value: 'Electronics',  label: 'Electronics',         emoji: '⚡' },
  { value: 'Clothing',     label: 'Clothing & Apparel', emoji: '👕' },
  { value: 'Furniture',    label: 'Furniture',          emoji: '🛋️' },
  { value: 'Books',        label: 'Books',              emoji: '📚' },
  { value: 'Sports',       label: 'Sports & Fitness',   emoji: '🏋️' },
  { value: 'Beauty',       label: 'Beauty & Care',      emoji: '✨' },
];

const CATEGORY_SPECS = {
  Electronics: [
    { key: 'brand',    label: 'Brand',    placeholder: 'e.g. Sony, Apple, Samsung' },
    { key: 'model',    label: 'Model No.', placeholder: 'e.g. WH-1000XM5' },
    { key: 'warranty', label: 'Warranty', placeholder: 'e.g. 1 Year' },
    { key: 'color',    label: 'Color',    placeholder: 'e.g. Midnight Black' },
  ],
  Clothing: [
    { key: 'material',   label: 'Material',  placeholder: 'e.g. 100% Cotton' },
    { key: 'gender',     label: 'Gender',    placeholder: 'e.g. Unisex, Women, Men' },
    { key: 'sizeMatrix', label: 'Sizes',     placeholder: 'e.g. S, M, L, XL, XXL' },
    { key: 'color',      label: 'Color',     placeholder: 'e.g. Navy Blue' },
  ],
  Furniture: [
    { key: 'dimensions', label: 'Dimensions (L×W×H)', placeholder: 'e.g. 120×60×75 cm' },
    { key: 'material',   label: 'Material',           placeholder: 'e.g. Solid Teak' },
    { key: 'color',      label: 'Finish/Color',        placeholder: 'e.g. Walnut Brown' },
  ],
  Books: [
    { key: 'author',    label: 'Author',    placeholder: 'e.g. Yuval Noah Harari' },
    { key: 'publisher', label: 'Publisher', placeholder: 'e.g. Penguin Books' },
    { key: 'isbn',      label: 'ISBN',      placeholder: 'e.g. 978-3-16-148410-0' },
  ],
  Sports: [
    { key: 'brand',  label: 'Brand',    placeholder: 'e.g. Nike, Adidas' },
    { key: 'weight', label: 'Weight',   placeholder: 'e.g. 1.2 kg' },
    { key: 'color',  label: 'Color',    placeholder: 'e.g. Red / Black' },
  ],
  Beauty: [
    { key: 'brand',        label: 'Brand',       placeholder: 'e.g. L\'Oréal' },
    { key: 'skinType',    label: 'Skin Type',   placeholder: 'e.g. All / Oily / Dry' },
    { key: 'expiryMonths',label: 'Shelf Life',  placeholder: 'e.g. 24 months' },
  ],
};

/* ════════════════════════════════════════════════════════════
    NEW PRODUCT COMPONENT
═══════════════════════════════════════════════════════════════ */
export default function NewProduct({ showToast, setProducts: _setProducts, products: _products }) {
  const { id: updateId } = useParams();
  const navigate      = useNavigate();
  const isUpdate      = Boolean(updateId);
  const userId        = localStorage.getItem('userId') || '';

  const [formData, setFormData] = useState({
    userId: userId,
    productName: '',
    productDescription: '',
    productMainImg: '',
    productCarousel: ['', '', ''],
    productSizes: [],
    productUnits:0,
    productGender: '',
    productCategory: 'Electronics',
    productPrice: '',
    productDiscount: 0,
    productStock: '',
    specifications: {}
  });

  const [submitting, setSubmitting] = useState(false);
  const [imgPreview, setImgPreview] = useState('');
  const [imgError, setImgError]     = useState(false);
  const [activeStep, setActiveStep] = useState(0);   // 0=details, 1=specs, 2=media
  const [catOpen, setCatOpen]       = useState(false);
  const catRef = useRef(null);

  /* Helper utilities to mutate top-level state fields and specifications cleanly */
  const setField  = (key, val) => setFormData(p => ({ ...p, [key]: val }));
  const setSpec   = (key, val) => setFormData(p => ({ ...p, specifications: { ...p.specifications, [key]: val } }));
  const clearSpec = (key)      => setFormData(p => {
    const s = { ...p.specifications };
    delete s[key];
    return { ...p, specifications: s };
  });

  const handleCategoryChange = (val) => {
    setFormData(p => ({ ...p, productCategory: val, specifications: {} }));
    setCatOpen(false);
  };

  /* Close category dropdown on outside click */
  useEffect(() => {
    const handler = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* Image preview updater targeting the single unified data source */
  useEffect(() => {
    if (formData.productMainImg) {
      setImgError(false);
      setImgPreview(formData.productMainImg);
    } else {
      setImgPreview('');
    }
          console.log("product stocks:",formData.productStock);

  }, [formData.productMainImg]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if(formData.productMainImg.toString == ""){
      showToast("main image should not be empty","error");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post('http://localhost:6001/api/products/add-new-product', {
        ...formData,
        productPrice: Number(formData.productPrice),
        productDiscount: Number(formData.productDiscount),
        productUnits: Number(formData.productStock)
        
        
      });
      console.log("product stocks:",formData.productStock);
      showToast("Product successfully published into active inventory!", "success");
      setTimeout(() => navigate('/admin/products'), 1500);
    } catch (err) { 
      showToast(err.response?.data?.message || "Error publishing item to database.", "error"); 
    } finally { 
      setSubmitting(false); 
    }
  };

  const specFields   = CATEGORY_SPECS[formData.productCategory] || [];
  const selectedCat  = CATEGORIES.find(c => c.value === formData.productCategory);
  const finalPrice   = formData.productPrice && formData.productDiscount
    ? (formData.productPrice * (1 - formData.productDiscount / 100)).toFixed(0)
    : formData.productPrice;

  const STEPS = [
    { label: 'Basic Info',     icon: <Tag size={14} /> },
    { label: 'Specifications', icon: <SlidersHorizontal size={14} /> },
    { label: 'Media & Publish', icon: <ImageIcon size={14} /> },
  ];

  return (
    <motion.div
      className="np-wrap"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      {/* ── Page Header ── */}
      <div className="np-page-header">
        <div className="np-page-header__icon">
          {isUpdate ? <Edit3 size={20} /> : <PlusCircle size={20} />}
        </div>
        <div>
          <h2 className="np-page-header__title">
            {isUpdate ? 'Edit Product' : 'Add New Product'}
          </h2>
          <p className="np-page-header__sub">
            {isUpdate
              ? 'Update product details, specs, and media below.'
              : 'Fill in the details to list a new product on ShopEZ.'}
          </p>
        </div>
      </div>

      {/* ── Step Tabs ── */}
      <div className="np-steps">
        {STEPS.map((step, i) => (
          <button
            key={i}
            className={`np-step${activeStep === i ? ' np-step--active' : ''}${i < activeStep ? ' np-step--done' : ''}`}
            onClick={() => setActiveStep(i)}
            type="button"
          >
            <span className="np-step__num">
              {i < activeStep ? <CheckCircle size={14} /> : step.icon}
            </span>
            <span className="np-step__label">{step.label}</span>
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit}>
        <div className="np-layout">

          {/* ── LEFT: Form Panels ── */}
          <div className="np-form-col">

            {/* STEP 0 – Basic Info */}
            <AnimatePresence mode="wait">
              {activeStep === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="np-card">
                    <div className="np-card__head">
                      <Tag size={16} className="np-card__icon np-card__icon--blue" />
                      <span className="np-card__title">Basic Information</span>
                    </div>

                    {/* Title */}
                    <div className="np-field">
                      <label className="np-label">Product Title <span className="np-required">*</span></label>
                      <input
                        required
                        className="np-input"
                        value={formData.productName}
                        onChange={e => setField('productName', e.target.value)}
                        placeholder="e.g. Wireless Noise-Cancelling Headphones"
                      />
                    </div>

                    {/* Category Dropdown */}
                    <div className="np-field" ref={catRef}>
                      <label className="np-label">Category <span className="np-required">*</span></label>
                      <div className="np-cat-trigger" onClick={() => setCatOpen(v => !v)}>
                        <span className="np-cat-trigger__emoji">{selectedCat?.emoji}</span>
                        <span className="np-cat-trigger__text">{selectedCat?.label}</span>
                        <ChevronDown size={14} className={`np-cat-trigger__arrow${catOpen ? ' open' : ''}`} />
                      </div>
                      <AnimatePresence>
                        {catOpen && (
                          <motion.div
                            className="np-cat-menu"
                            initial={{ opacity: 0, y: -6, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.98 }}
                            transition={{ duration: 0.15 }}
                          >
                            {CATEGORIES.map(cat => (
                              <div
                                key={cat.value}
                                className={`np-cat-option${formData.productCategory === cat.value ? ' selected' : ''}`}
                                onClick={() => handleCategoryChange(cat.value)}
                              >
                                <span>{cat.emoji}</span>
                                <span>{cat.label}</span>
                                {formData.productCategory === cat.value && <CheckCircle size={13} className="np-cat-check" />}
                              </div>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Price + Stock row */}
                    <div className="np-row">
                      <div className="np-field">
                        <label className="np-label">
                          <DollarSign size={12} /> Price (₹) <span className="np-required">*</span>
                        </label>
                        <div className="np-input-prefix">
                          <span className="np-prefix">₹</span>
                          <input
                            required
                            type="number"
                            step="0.01"
                            min="0"
                            className="np-input np-input--prefixed"
                            value={formData.productPrice}
                            onChange={e => setField('productPrice', e.target.value)}
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                      <div className="np-field">
                        <label className="np-label">
                          <Package size={12} /> Stock Units <span className="np-required">*</span>
                        </label>
                        <input
                          required
                          type="number"
                          min="0"
                          className="np-input"
                          value={formData.productStock}
                          onChange={e => setField('productStock', e.target.value)}
                          placeholder="e.g. 50"
                        />
                      </div>
                    </div>

                    {/* Discount */}
                    <div className="np-field">
                      <label className="np-label">
                        <Percent size={12} /> Discount (%)
                      </label>
                      <div className="np-discount-wrap">
                        <input
                          type="range"
                          min="0"
                          max="80"
                          step="1"
                          className="np-range"
                          value={formData.productDiscount}
                          onChange={e => setField('productDiscount', Number(e.target.value))}
                        />
                        <div className="np-discount-info">
                          <span className="np-discount-value">{formData.productDiscount}%</span>
                          {formData.productDiscount > 0 && formData.productPrice && (
                            <span className="np-discount-final">
                              Final: ₹{Number(finalPrice).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div className="np-field">
                      <label className="np-label">
                        <AlignLeft size={12} /> Description
                      </label>
                      <textarea
                        className="np-textarea"
                        rows={4}
                        value={formData.productDescription}
                        onChange={e => setField('productDescription', e.target.value)}
                        placeholder="Describe the product — key features, use case, what makes it stand out..."
                      />
                      <span className="np-char-count">{formData.productDescription.length} chars</span>
                    </div>

                    <button type="button" className="np-next-btn" onClick={() => setActiveStep(1)}>
                      Next: Specifications →
                    </button>
                  </div>
                </motion.div>
              )}

              {/* STEP 1 – Specifications */}
              {activeStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="np-card">
                    <div className="np-card__head">
                      <SlidersHorizontal size={16} className="np-card__icon np-card__icon--purple" />
                      <span className="np-card__title">Specifications</span>
                      <span className="np-card__sub">for {selectedCat?.label}</span>
                    </div>

                    {specFields.length === 0 ? (
                      <div className="np-no-specs">
                        No predefined specs for this category. You can skip to the next step.
                      </div>
                    ) : (
                      <div className="np-specs-grid">
                        {specFields.map(({ key, label, placeholder }) => (
                          <div key={key} className="np-field np-spec-field">
                            <label className="np-label">{label}</label>
                            <div className="np-spec-input-wrap">
                              <input
                                className="np-input"
                                value={formData.specifications[key] || ''}
                                onChange={e => setSpec(key, e.target.value)}
                                placeholder={placeholder}
                              />
                              {formData.specifications[key] && (
                                <button
                                  type="button"
                                  className="np-spec-clear"
                                  onClick={() => clearSpec(key)}
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="np-step-btns">
                      <button type="button" className="np-back-btn" onClick={() => setActiveStep(0)}>← Back</button>
                      <button type="button" className="np-next-btn" onClick={() => setActiveStep(2)}>Next: Media & Publish →</button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 2 – Media & Publish */}
              {activeStep === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="np-card">
                    <div className="np-card__head">
                      <ImageIcon size={16} className="np-card__icon np-card__icon--green" />
                      <span className="np-card__title">Product Image</span>
                    </div>

                    <div className="np-field">
                      <label className="np-label">Image Picker <span className="np-required">*</span></label>
                      <div className="np-img-input-wrap">
                        <Upload size={14} className="np-img-input-icon" />
                        <ImagePicker onImageSelected={(base64) => setFormData({ ...formData, productMainImg: base64 })} value={formData.productMainImg} />

                        {formData.productMainImg && (
                          <button
                            type="button"
                            className="np-img-clear"
                            onClick={() => { setField('productMainImg', ''); setImgPreview(''); }}
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>
                      <p className="np-hint">Select or upload a public product image asset. Preview updates automatically.</p>
                    </div>

                    <div className="np-step-btns">
                      <button type="button" className="np-back-btn" onClick={() => setActiveStep(1)}>← Back</button>
                      <button
                        type="submit"
                        className={`np-publish-btn${isUpdate ? ' np-publish-btn--update' : ''}`}
                        disabled={submitting}
                      >
                        {submitting ? (
                          <><span className="np-spinner" /> Saving...</>
                        ) : isUpdate ? (
                          <><Edit3 size={15} /> Save Changes</>
                        ) : (
                          <><CheckCircle size={15} /> Publish Product</>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── RIGHT: Live Preview ── */}
          <div className="np-preview-col">
            <div className="np-preview-card">
              <div className="np-preview-card__head">
                <Eye size={14} />
                <span>Live Preview</span>
              </div>

              {/* Image zone */}
              <div className="np-preview-img-zone">
                {imgPreview && !imgError ? (
                  <img
                    src={imgPreview}
                    alt="preview"
                    className="np-preview-img"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="np-preview-img-placeholder">
                    <ImageIcon size={32} />
                    <span>Image preview</span>
                  </div>
                )}
                {formData.productDiscount > 0 && (
                  <div className="np-preview-discount-badge">
                    {formData.productDiscount}% OFF
                  </div>
                )}
                {formData.productCategory && (
                  <div className="np-preview-cat-badge">
                    {selectedCat?.emoji} {formData.productCategory}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="np-preview-info">
                <h3 className="np-preview-title">
                  {formData.productName || <span className="np-preview-placeholder">Product name appears here</span>}
                </h3>

                {/* Pricing */}
                <div className="np-preview-pricing">
                  {formData.productPrice ? (
                    <>
                      <span className="np-preview-price">
                        ₹{Number(finalPrice).toLocaleString('en-IN')}
                      </span>
                      {formData.productDiscount > 0 && (
                        <span className="np-preview-mrp">
                          ₹{Number(formData.productPrice).toLocaleString('en-IN')}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="np-preview-placeholder">Price appears here</span>
                  )}
                </div>

                {/* Stock */}
                {formData.productStock && (
                  <div className={`np-preview-stock${Number(formData.productStock) < 15 ? ' np-preview-stock--low' : ''}`}>
                    {Number(formData.productStock) < 15 ? '⚠️' : '✅'} {formData.productStock} units in stock
                  </div>
                )}

                {/* Description snippet */}
                {formData.productDescription && (
                  <p className="np-preview-desc">
                    {formData.productDescription.slice(0, 100)}{formData.productDescription.length > 100 ? '...' : ''}
                  </p>
                )}

                {/* Specs */}
                {Object.keys(formData.specifications).length > 0 && (
                  <div className="np-preview-specs">
                    {Object.entries(formData.specifications).filter(([,v]) => v).map(([k, v]) => (
                      <div key={k} className="np-preview-spec-row">
                        <span className="np-preview-spec-key">{k}</span>
                        <span className="np-preview-spec-val">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Summary card */}
            <div className="np-summary-card">
              <div className="np-summary-row">
                <span>Category</span>
                <strong>{selectedCat?.emoji} {formData.productCategory}</strong>
              </div>
              <div className="np-summary-row">
                <span>MRP</span>
                <strong>{formData.productPrice ? `₹${Number(formData.productPrice).toLocaleString('en-IN')}` : '—'}</strong>
              </div>
              <div className="np-summary-row">
                <span>Discount</span>
                <strong className="np-summary-discount">{formData.productDiscount || 0}%</strong>
              </div>
              <div className="np-summary-row">
                <span>Final Price</span>
                <strong className="np-summary-final">
                  {formData.productPrice ? `₹${Number(finalPrice).toLocaleString('en-IN')}` : '—'}
                </strong>
              </div>
              <div className="np-summary-row">
                <span>Stock</span>
                <strong>{formData.productStock ? `${formData.productStock} units` : '—'}</strong>
              </div>
              <div className="np-summary-row">
                <span>Specs filled</span>
                <strong>{Object.values(formData.specifications).filter(Boolean).length} / {specFields.length}</strong>
              </div>
            </div>
          </div>

        </div>
      </form>
    </motion.div>
  );
}