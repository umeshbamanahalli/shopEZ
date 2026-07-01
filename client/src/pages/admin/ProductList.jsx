import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  Edit3, Trash2, Image as ImageIcon, Sliders, X,
  Layers, Percent, CheckCircle, AlertTriangle,
  Save, Tag, DollarSign, Upload, Link2, Box
} from 'lucide-react';
import '../../styles/ProductList.css';

const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v || 0);

async function safeFetch(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    return await res.json();
  } catch (_e) { return null; }
}

// Category-wise size/option sets used by the Update modal
const CATEGORY_SIZE_MAP = {
  'Shirts': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  'T-Shirts': ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  'Hoodies': ['S', 'M', 'L', 'XL', 'XXL'],
  'Jackets': ['S', 'M', 'L', 'XL', 'XXL'],
  'Jeans': ['28', '30', '32', '34', '36', '38'],
  'Trousers': ['28', '30', '32', '34', '36', '38'],
  'Footwear': ['6', '7', '8', '9', '10', '11', '12'],
  'Shoes': ['6', '7', '8', '9', '10', '11', '12'],
  'Accessories': ['One Size'],
  'Bags': ['One Size'],
  'Watches': ['One Size'],
};
const DEFAULT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

// Only these categories deal in apparel sizing/gender — everything else
// (Electronics, Home Decor, etc.) skips those fields entirely.
const CLOTHING_CATEGORIES = [
  'Shirts', 'T-Shirts', 'Hoodies', 'Jackets', 'Jeans', 'Trousers', 'Footwear', 'Shoes'
];

export default function ProductList({ products, searchTerm, showToast, setProducts }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [updateProduct, setUpdateProduct] = useState(null); // product targeted by the Full Edit modal

  // Drawer Quick-Edit Fields
  const [inlineStock, setInlineStock] = useState(0);
  const [inlineDiscount, setInlineDiscount] = useState(0);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // Full Update Modal Fields
  const [updateForm, setUpdateForm] = useState(null);
  const [updateImgMode, setUpdateImgMode] = useState('url');
  const [isSavingUpdate, setIsSavingUpdate] = useState(false);
  const [updateInitial, setUpdateInitial] = useState(null); // snapshot to diff against on save
  const [updateImgFile, setUpdateImgFile] = useState(null); // actual File object, if a new image was picked

  const filtered = (products || []).filter(p =>
    (p.title || p.name || '').toLowerCase().includes((searchTerm || '').toLowerCase())
  );

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this product permanently from the registry?')) return;
    const token = localStorage.getItem('token');

    // Optimistic UI Update
    setProducts(prev => prev.filter(p => (p._id || p.id) !== id));

    const result = await safeFetch(`http://localhost:6001/api/products/delete-product/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (result) {
      showToast('Product removed from registry.');
    } else {
      showToast('Failed to sync deletion with backend.');
    }
  };

  const openQuickEdit = (product) => {
    setSelectedProduct(product);
    setInlineStock(product.stock || 0);
    setInlineDiscount(product.discount || 0);
    setIsFeatured(product.featured || false);
  };

  const handleQuickUpdate = async (e) => {
    e.preventDefault();
    setIsUpdating(true);
    const pid = selectedProduct._id || selectedProduct.id;
    const token = localStorage.getItem('token');

    const updatedData = {
      ...selectedProduct,
      stock: parseInt(inlineStock) || 0,
      discount: parseInt(inlineDiscount) || 0,
      featured: isFeatured
    };

    const result = await safeFetch(`http://localhost:6001/api/admin/product/${pid}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify(updatedData)
    });

    setIsUpdating(false);
    if (result) {
      setProducts(prev => prev.map(p => ((p._id || p.id) === pid ? updatedData : p)));
      showToast('Inventory updated successfully.');
      setSelectedProduct(null);
    } else {
      showToast('Failed to update product details.');
    }
  };

  // ── Full Edit modal handlers ──────────────────────────────────
  const openUpdateModal = (product) => {
    const initial = {
      title: product.title || product.name || '',
      description: product.description || '',
      mainImg: product.mainImg || product.imageUrl || '',
      category: product.category || '',
      newCategory: '',
      gender: product.gender || '',
      price: product.price || 0,
      discount: product.discount || 0,
      sizes: product.sizes || [],
    };
    setUpdateProduct(product);
    setUpdateForm(initial);
    setUpdateInitial(initial);
    setUpdateImgFile(null);
    setUpdateImgMode('url');
  };

  const closeUpdateModal = () => {
    setUpdateProduct(null);
    setUpdateForm(null);
    setUpdateInitial(null);
    setUpdateImgFile(null);
  };

  const handleUpdateField = (e) => {
    const { name, value } = e.target;
    setUpdateForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCategoryFieldChange = (e) => {
    const newCategory = e.target.value;
    const validSizes = CATEGORY_SIZE_MAP[newCategory] || DEFAULT_SIZES;
    const stillClothing = CLOTHING_CATEGORIES.includes(newCategory);
    setUpdateForm(prev => ({
      ...prev,
      category: newCategory,
      // Non-clothing categories don't carry size/gender info at all
      sizes: stillClothing ? prev.sizes.filter(s => validSizes.includes(s)) : [],
      gender: stillClothing ? prev.gender : '',
    }));
  };

  const toggleUpdateSize = (size) => {
    setUpdateForm(prev => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter(s => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const handleUpdateImageFile = (file) => {
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    setUpdateImgFile(file);
    setUpdateForm(prev => ({ ...prev, mainImg: blobUrl }));
  };

 const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!updateProduct || !updateForm || !updateInitial) return;
    setIsSavingUpdate(true);

    const pid = updateProduct._id || updateProduct.id;
    const token = localStorage.getItem('token');
    const finalCategory = updateForm.category === 'new category' ? updateForm.newCategory : updateForm.category;
    const initialCategory = updateInitial.category === 'new category' ? updateInitial.newCategory : updateInitial.category;

    // Use FormData for binary uploads
    const data = new FormData();
    let hasChanges = false;

    // Append text fields if they changed
    if (updateForm.title !== updateInitial.title) {
      data.append('productName', updateForm.title);
      hasChanges = true;
    }
    if (updateForm.description !== updateInitial.description) {
      data.append('productDescription', updateForm.description);
      hasChanges = true;
    }
    if (finalCategory !== initialCategory) {
      data.append('productCategory', finalCategory);
      hasChanges = true;
    }
    if (Number(updateForm.price) !== Number(updateInitial.price)) {
      data.append('productPrice', Number(updateForm.price));
      hasChanges = true;
    }
    if (Number(updateForm.discount) !== Number(updateInitial.discount)) {
      data.append('productDiscount', Number(updateForm.discount));
      hasChanges = true;
    }

    const isClothing = CLOTHING_CATEGORIES.includes(finalCategory);
    if (isClothing) {
      if (updateForm.gender !== updateInitial.gender) {
        data.append('productGender', updateForm.gender);
        hasChanges = true;
      }
      const sizesChanged = JSON.stringify([...updateForm.sizes].sort()) !== JSON.stringify([...updateInitial.sizes].sort());
      if (sizesChanged) {
        data.append('productSizes', JSON.stringify(updateForm.sizes));
        hasChanges = true;
      }
    }

    // ─── IMAGE FIELD LOGIC ───
    if (updateImgMode === 'file' && updateImgFile) {
      // Append raw binary file to the form
      data.append('productMainImgFile', updateImgFile);
      hasChanges = true;
    } else if (updateImgMode === 'url' && updateForm.mainImg !== updateInitial.mainImg) {
      data.append('productMainImg', updateForm.mainImg);
      hasChanges = true;
    }

    if (!hasChanges) {
      showToast('No changes to save.');
      setIsSavingUpdate(false);
      closeUpdateModal();
      return;
    }

    try {
      const response = await axios.put(
        `http://localhost:6001/api/products/update-product/${pid}`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
            // CRITICAL: Removed 'Content-Type': 'multipart/form-data'.
            // This lets the browser generate the multipart boundary automatically.
          }
        }
      );

      const serverUpdatedProduct = response.data?.product || response.data;

      setProducts(prev => prev.map(p => {
        const matchingId = (p._id || p.id) === pid;
        if (!matchingId) return p;

        if (serverUpdatedProduct && typeof serverUpdatedProduct === 'object') {
          return {
            ...p,
            ...serverUpdatedProduct,
            title: serverUpdatedProduct.title || serverUpdatedProduct.productName || updateForm.title,
            mainImg: serverUpdatedProduct.mainImg || serverUpdatedProduct.productMainImg || updateForm.mainImg
          };
        }

        return {
          ...p,
          title: updateForm.title,
          description: updateForm.description,
          mainImg: updateForm.mainImg, // Fallback to preview url state
          category: finalCategory,
          gender: isClothing ? updateForm.gender : '',
          price: Number(updateForm.price),
          discount: Number(updateForm.discount),
          sizes: isClothing ? updateForm.sizes : [],
        };
      }));

      showToast('Product updated successfully.');
      closeUpdateModal();
    } catch (err) {
      console.error('Update Request Error:', err);
      showToast('Failed to update product: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsSavingUpdate(false);
    }
  };

  const activeSizeOptions = updateForm ? (CATEGORY_SIZE_MAP[updateForm.category] || DEFAULT_SIZES) : DEFAULT_SIZES;
  const updateDiscountedPrice = updateForm && updateForm.price > 0 && updateForm.discount > 0
    ? (updateForm.price * (1 - updateForm.discount / 100)).toFixed(2)
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="pl-layout-container"
    >
      <div className="ad-panel">
        <div className="ad-panel__head">
          <span className="ad-panel__title">
            <span className="ad-panel__dot" />
            Product Catalog
          </span>
          <span className="ad-count-badge">{filtered.length} Items</span>
        </div>

        {filtered.length === 0 ? (
          <div className="pl-empty">
            <ImageIcon size={32} />
            <p>No products found</p>
          </div>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>Product Details</th>
                  <th>Category</th>
                  <th>Pricing (INR)</th>
                  <th>Stock Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
               {filtered.map((p) => {
  // Guard clause: skip if there is no userId
  // if (p.userId !== localStorage.getItem('userId')) return null;

  const pid = p._id || p.id;
  const displayImg = p.mainImg || p.imageUrl;
  
  // Standardized to 'p.stock' to match the rendering text below
  const currentStock = p.stock ?? 0;
  const isLowStock = currentStock < 15;

  return (
    <tr key={pid} className={p.featured ? 'tr-featured-highlight' : ''}>
      <td>
        <div className="pl-product-cell">
          {displayImg ? (
            <img className="ad-product-thumb" src={displayImg} alt={p.title || p.name} />
          ) : (
            <div className="ad-product-thumb--placeholder">
              <ImageIcon size={14} />
            </div>
          )}
          <div>
            <div className="ad-cell-primary">
              {p.title || p.name}
              {p.featured && <span className="featured-inline-tag">Featured</span>}
            </div>
            {p.specifications && Object.keys(p.specifications).length > 0 && (
              <div className="ad-cell-secondary">
                {Object.entries(p.specifications)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </div>
            )}
          </div>
        </div>
      </td>
      <td>
        <span className="ad-category-badge">{p.category || 'Uncategorized'}</span>
      </td>
      <td>
        <div className="pl-price-block">
          <span className="ad-price-text">{formatINR(p.price)}</span>
          {p.discount > 0 && <span className="ad-discount-text">{p.discount}% off</span>}
        </div>
      </td>
      <td>
        <span className={`pl-stock ${isLowStock ? 'pl-stock--low' : 'pl-stock--healthy'}`}>
          {isLowStock ? <AlertTriangle size={12} /> : <CheckCircle size={12} />}
          {currentStock} units
        </span>
      </td>
      <td>
        <div className="ad-actions">
          <button
            className="ad-icon-btn ad-icon-btn--quick"
            onClick={() => openQuickEdit(p)}
            title="Quick Adjustments"
          >
            <Sliders size={15} />
          </button>
          <button
            className="ad-icon-btn ad-icon-btn--edit"
            onClick={() => openUpdateModal(p)}
            title="Full Edit"
          >
            <Edit3 size={15} />
          </button>
          <button
            className="ad-icon-btn ad-icon-btn--delete"
            onClick={() => handleDelete(pid)}
            title="Delete Product"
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
          </div>
        )}
      </div>

      {/* ─── SLIDING CONTROL DRAWER OVERLAY (Quick Adjustments) ─── */}
      <AnimatePresence>
        {selectedProduct && (
          <>
            <motion.div
              className="drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
            />
            <motion.div
              className="admin-control-drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
            >
              <div className="drawer-header">
                <div className="drawer-title-stack">
                  <h3>Quick Controls</h3>
                  <span className="drawer-sku">ID: {selectedProduct._id || selectedProduct.id}</span>
                </div>
                <button className="drawer-close-btn" onClick={() => setSelectedProduct(null)}>
                  <X size={18} />
                </button>
              </div>

              <div className="drawer-body">
                <div className="drawer-item-summary">
                  <img src={selectedProduct.mainImg || selectedProduct.imageUrl} alt="" />
                  <div>
                    <h4>{selectedProduct.title || selectedProduct.name}</h4>
                    <p>{selectedProduct.category}</p>
                  </div>
                </div>

                <form onSubmit={handleQuickUpdate} className="drawer-form-layout">
                  <div className="drawer-field-group">
                    <label><Layers size={14} /> Available Warehouse Stock</label>
                    <input
                      type="number"
                      min="0"
                      className="drawer-input"
                      value={inlineStock}
                      onChange={(e) => setInlineStock(e.target.value)}
                    />
                  </div>

                  <div className="drawer-field-group">
                    <label><Percent size={14} /> Markdown Rate (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="drawer-input"
                      value={inlineDiscount}
                      onChange={(e) => setInlineDiscount(e.target.value)}
                    />
                  </div>

                  <div className="drawer-checkbox-group">
                    <label className="toggle-switch">
                      <input
                        type="checkbox"
                        checked={isFeatured}
                        onChange={(e) => setIsFeatured(e.target.checked)}
                      />
                      <span className="toggle-slider"></span>
                    </label>
                    <div className="checkbox-labels">
                      <span className="cb-title">Feature this item</span>
                      <span className="cb-desc">Promote item to primary store banner visibility</span>
                    </div>
                  </div>

                  <div className="drawer-live-preview">
                    <span className="preview-label">Calculated Base Price</span>
                    <span className="preview-val">
                      {formatINR(selectedProduct.price - (selectedProduct.price * (inlineDiscount / 100)))}
                    </span>
                  </div>

                  <div className="drawer-action-stack">
                    <button
                      type="button"
                      className="drawer-btn drawer-btn--secondary"
                      onClick={() => setSelectedProduct(null)}
                      disabled={isUpdating}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="drawer-btn drawer-btn--primary"
                      disabled={isUpdating}
                    >
                      {isUpdating ? 'Saving...' : 'Save Settings'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ─── FULL UPDATE MODAL (Edit button) ─── */}
      <AnimatePresence>
        {updateProduct && updateForm && (
          <div className="pl-update-modal-backdrop" onClick={closeUpdateModal}>
            <motion.div
              className="pl-update-modal"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 16 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pl-update-modal-header">
                <div>
                  <span className="pl-update-eyebrow">Full Product Edit</span>
                  <h3>{updateProduct.title || updateProduct.name}</h3>
                </div>
                <button className="drawer-close-btn" onClick={closeUpdateModal}>
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSaveUpdate} className="pl-update-modal-body">
                <div className="pl-update-grid">

                  {/* Left: image */}
                  <div className="pl-update-img-col">
                    <div className="pl-update-img-preview">
                      {updateForm.mainImg
                        ? <img src={updateForm.mainImg} alt="Preview" />
                        : <div className="pl-update-img-empty"><ImageIcon size={26} /></div>}
                    </div>

                    <div className="pl-update-img-tabs">
                      <button type="button" className={`pl-tab-btn ${updateImgMode === 'url' ? 'active' : ''}`} onClick={() => setUpdateImgMode('url')}>
                        <Link2 size={13} /> URL
                      </button>
                      <button type="button" className={`pl-tab-btn ${updateImgMode === 'file' ? 'active' : ''}`} onClick={() => setUpdateImgMode('file')}>
                        <Upload size={13} /> Upload
                      </button>
                    </div>

                    {updateImgMode === 'url' ? (
                      <input
                        className="drawer-input"
                        type="text"
                        name="mainImg"
                        value={updateForm.mainImg}
                        onChange={handleUpdateField}
                        placeholder="https://..."
                      />
                    ) : (
                      <label className="pl-update-file-label">
                        <Upload size={14} />
                        <span>Choose image</span>
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleUpdateImageFile(e.target.files[0]);
                            }
                          }}
                        />
                      </label>
                    )}
                  </div>

                  {/* Right: fields */}
                  <div className="pl-update-fields-col">
                    <div className="drawer-field-group">
                      <label><Box size={14} /> Title</label>
                      <input className="drawer-input" type="text" name="title" value={updateForm.title} onChange={handleUpdateField} required />
                    </div>

                    <div className="drawer-field-group">
                      <label>Description</label>
                      <textarea className="drawer-input pl-update-textarea" rows="3" name="description" value={updateForm.description} onChange={handleUpdateField} required />
                    </div>

                    <div className="pl-update-field-row">
                      <div className="drawer-field-group">
                        <label><Tag size={14} /> Category</label>
                        <select className="drawer-input" name="category" value={updateForm.category} onChange={handleCategoryFieldChange} required>
                          <option value="">Select category</option>
                          {Object.keys(CATEGORY_SIZE_MAP).map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                          ))}
                          <option value="Electronics">Electronics</option>
                          <option value="Home Decor">Home Decor</option>
                          <option value="new category">+ New category</option>
                        </select>
                      </div>

                      {CLOTHING_CATEGORIES.includes(updateForm.category) && (
                        <div className="drawer-field-group">
                          <label>Gender</label>
                          <div className="drawer-toggle-group">
                            {['Unisex', 'Men', 'Women'].map(g => (
                              <button
                                type="button"
                                key={g}
                                className={`pl-tab-btn ${updateForm.gender === g ? 'active' : ''}`}
                                onClick={() => setUpdateForm(prev => ({ ...prev, gender: g }))}
                              >
                                {g}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {updateForm.category === 'new category' && (
                      <div className="drawer-field-group">
                        <label>New Category Name</label>
                        <input className="drawer-input" type="text" name="newCategory" value={updateForm.newCategory} onChange={handleUpdateField} required />
                      </div>
                    )}

                    {CLOTHING_CATEGORIES.includes(updateForm.category) && (
                      <div className="drawer-field-group">
                        <label>Sizes</label>
                        <div className="pl-update-size-grid">
                          {activeSizeOptions.map(size => (
                            <button
                              type="button"
                              key={size}
                              className={`pl-size-chip ${updateForm.sizes.includes(size) ? 'active' : ''}`}
                              onClick={() => toggleUpdateSize(size)}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pl-update-field-row">
                      <div className="drawer-field-group">
                        <label><DollarSign size={14} /> Price</label>
                        <input className="drawer-input" type="number" min="0" step="0.01" name="price" value={updateForm.price} onChange={handleUpdateField} required />
                      </div>
                      <div className="drawer-field-group">
                        <label><Percent size={14} /> Discount (%)</label>
                        <input className="drawer-input" type="number" min="0" max="100" name="discount" value={updateForm.discount} onChange={handleUpdateField} required />
                      </div>
                    </div>

                    {updateDiscountedPrice && (
                      <div className="drawer-live-preview">
                        <span className="preview-label">Final Price After Discount</span>
                        <span className="preview-val">{formatINR(updateDiscountedPrice)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="drawer-action-stack pl-update-actions">
                  <button type="button" className="drawer-btn drawer-btn--secondary" onClick={closeUpdateModal} disabled={isSavingUpdate}>
                    Cancel
                  </button>
                  <button type="submit" className="drawer-btn drawer-btn--primary" disabled={isSavingUpdate}>
                    {isSavingUpdate ? 'Saving...' : <><Save size={14} style={{ marginRight: 6 }} /> Save Changes</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}