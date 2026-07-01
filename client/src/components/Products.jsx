import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BsSliders } from 'react-icons/bs';
import '../styles/Products.css';

const Products = (props) => {
  const navigate = useNavigate();

  // 📦 Core Inventory Data States
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🎛️ Filter & Sort Selection States
  const [sortFilter, setSortFilter] = useState('popularity');
  const [categoryFilter, setCategoryFilter] = useState([]);
  const [genderFilter, setGenderFilter] = useState([]);

  // 1. Fetch data once on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const prodRes = await axios.get('http://localhost:6001/api/products/fetch-products');
        const catRes = await axios.get('http://localhost:6001/api/products/fetch-categories');
        
        setProducts(prodRes.data || []);
        setCategories(catRes.data || []);
      } catch (err) {
        console.error("Operational catalog pipeline failed:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 2. 🔥 DERIVED STATE (Filters and sorts data responsively based on current selections)
  const visibleProducts = useMemo(() => {
    // A. Filter by URL/Props route path base category
    let processed = !props.category || props.category === 'all' 
      ? [...products] 
      : products.filter(p => p.productCategory === props.category || p.category === props.category);

    // B. Apply sidebar dynamic checkbox selections
    if (categoryFilter.length > 0) {
      processed = processed.filter(p => categoryFilter.includes(p.productCategory || p.category));
    }
    if (genderFilter.length > 0) {
      processed = processed.filter(p => genderFilter.includes(p.gender));
    }

    // C. Sort the processed results safely without mutating original references
    if (sortFilter === 'low-price') {
      processed.sort((a, b) => Number(a.productPrice || a.price) - Number(b.productPrice || b.price));
    } else if (sortFilter === 'high-price') {
      processed.sort((a, b) => Number(b.productPrice || b.price) - Number(a.productPrice || a.price));
    } else if (sortFilter === 'discount') {
      processed.sort((a, b) => Number(b.productDiscount || b.discount || 0) - Number(a.productDiscount || a.discount || 0));
    }

    return processed;
  }, [products, props.category, categoryFilter, genderFilter, sortFilter]);

  // Checkbox Event Handlers
  const handleCategoryCheckBox = (e) => {
    const { value, checked } = e.target;
    setCategoryFilter(prev => checked ? [...prev, value] : prev.filter(c => c !== value));
  };

  const handleGenderCheckBox = (e) => {
    const { value, checked } = e.target;
    setGenderFilter(prev => checked ? [...prev, value] : prev.filter(g => g !== value));
  };

  if (loading) {
    return (
      <div className="catalog-loading-fallback">
        <div className="spinner-border text-primary" role="status"></div>
        <p>Assembling catalog collection...</p>
      </div>
    );
  }

  // Determine standard title values safely from routes
  const displayCategoryName = !props.category || props.category === 'all' ? 'All Curated Products' : `${props.category} Feed`;

  return (
    <div className="products-layout-wrapper" id="products-body">
      
      {/* LEFT SIDEBAR FILTER SHELF */}
      <aside className="products-filter-sidebar">
        <div className="filter-shelf-header">
          <BsSliders className="shelf-icon" />
          <h4>Filters</h4>
        </div>
        
        <div className="product-filters-body">
          {/* SORT SECTION */}
          <div className="filter-section-card">
            <h6>Sort By</h6>
            <div className="sub-filter-body">
              {['popularity', 'low-price', 'high-price', 'discount'].map((type) => (
                <div className="form-check custom-radio-wrapper" key={type}>
                  <input 
                    className="form-check-input" 
                    type="radio" 
                    name="sortRadio" 
                    id={`sort-${type}`} 
                    value={type} 
                    checked={sortFilter === type} 
                    onChange={(e) => setSortFilter(e.target.value)} 
                  />
                  <label className="form-check-label" htmlFor={`sort-${type}`}>
                    {type === 'popularity' && 'Popularity'}
                    {type === 'low-price' && 'Price: Low to High'}
                    {type === 'high-price' && 'Price: High to Low'}
                    {type === 'discount' && 'Top Discounts'}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC CATEGORIES OVERVIEW */}
          {(!props.category || props.category === 'all') && (
            <div className="filter-section-card">
              <h6>Categories</h6>
              <div className="sub-filter-body structural-scroll-box">
                {categories.map((cat) => (
                  <div className="form-check custom-checkbox-wrapper" key={cat}>
                    <input 
                      className="form-check-input" 
                      type="checkbox" 
                      value={cat} 
                      id={`cat-${cat}`} 
                      checked={categoryFilter.includes(cat)} 
                      onChange={handleCategoryCheckBox} 
                    />
                    <label className="form-check-label" htmlFor={`cat-${cat}`}>{cat}</label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* GENDER FILTERS */}
          <div className="filter-section-card">
            <h6>Target Audience</h6>
            <div className="sub-filter-body">
              {['Men', 'Women', 'Unisex'].map((gen) => (
                <div className="form-check custom-checkbox-wrapper" key={gen}>
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    value={gen} 
                    id={`gender-${gen}`} 
                    checked={genderFilter.includes(gen)} 
                    onChange={handleGenderCheckBox} 
                  />
                  <label className="form-check-label" htmlFor={`gender-${gen}`}>{gen}</label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT MAIN CATALOG GRID CONTAINER */}
      <main className="products-main-feed">
        <div className="feed-header-row">
          <h3>
            {displayCategoryName}
            <span className="results-count-pill">{visibleProducts.length} Items</span>
          </h3>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="empty-catalog-fallback">
            <p>No products match your active criteria. Try clearing some filters.</p>
          </div>
        ) : (
          <div className="products-grid-matrix">
            {visibleProducts.map((product) => {
              // Standardize values cleanly between possible alternate backend field namings
              const rawPrice = Number(product.productPrice || product.price || 0);
              const discountPercent = Number(product.productDiscount || product.discount || 0);
              const discountedPrice = Math.round(rawPrice - (rawPrice * discountPercent) / 100);
              const mainImage = product.productMainImg || product.mainImg || product.image;
              const productTitle = product.productName || product.title;
              const productDesc = product.productDescription || product.description;
              
              return (
                <div 
                  className="product-card-item" 
                  key={product._id}
                  onClick={() => navigate(`/product/${product._id}`)}
                >
                  <div className="card-image-wrapper">
                    <img src={mainImage} alt={productTitle} loading="lazy" />
                    {discountPercent > 0 && <span className="grid-discount-badge">-{discountPercent}%</span>}
                  </div>
                  
                  <div className="card-details-payload">
                    <h5 className="card-product-title">{productTitle}</h5>
                    {productDesc && <p className="card-product-desc">{productDesc}</p>}
                    
                    <div className="card-pricing-row">
                      <span className="sale-price">₹{discountedPrice.toLocaleString('en-IN')}</span>
                      {discountPercent > 0 && (
                        <span className="strikethrough-price">₹{rawPrice.toLocaleString('en-IN')}</span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Products;