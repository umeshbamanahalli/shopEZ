import { useContext, useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BsCart3, BsSun, BsMoonStars } from 'react-icons/bs';
import { ImCancelCircle } from 'react-icons/im';
import axios from 'axios';
import { GeneralContext } from '../context/GeneralContext';
import shopping_cart from '/src/images/shopping_cart.png';
import AdminDashboard from '../pages/admin/AdminDashboard'; // 1. Import your AdminDashboard component here
import '../styles/Navbar.css';

function SearchIcon({ size = 15, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  );
}

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, username, usertype, theme, toggleTheme } = useContext(GeneralContext);

  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [showDrop, setShowDrop] = useState(false);
  const [noResult, setNoResult] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const searchRef = useRef(null);
  const dropRef = useRef(null);

  const isHeroPage = ['/', '/home'].includes(location.pathname);
  const isAdmin = usertype?.toLowerCase() === 'admin';

  // 2. Updated conditional layout swap:
  if (isAdmin) {
    return <AdminDashboard />;
  }

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get('http://localhost:6001/api/products/fetch-categories');
      setCategories(res.data || []);
    } catch (err) {
      console.error('Navbar categories fetch error:', err.message);
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target) && !searchRef.current?.contains(e.target)) {
        setShowDrop(false);
        setNoResult(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleSearchChange = useCallback((val) => {
    setSearch(val);
    setNoResult(false);
    if (val.trim().length > 0) {
      const hits = categories.filter(c => c.toLowerCase().includes(val.toLowerCase()));
      setFiltered(hits);
      setShowDrop(true);
    } else {
      setFiltered([]);
      setShowDrop(false);
    }
  }, [categories]);

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (!search.trim()) return;
    const match = categories.find(c => c.toLowerCase() === search.trim().toLowerCase());
    if (match) {
      setNoResult(false);
      setShowDrop(false);
      navigate(`/category/${match}`);
    } else {
      setNoResult(true);
      setFiltered([]);
    }
  };

  const pickCategory = (cat) => {
    setSearch(cat);
    setShowDrop(false);
    setNoResult(false);
    navigate(`/category/${cat}`);
  };

  const initials = username ? username.slice(0, 2).toUpperCase() : '?';

  const navClass = [
    'nb-shell',
    isHeroPage && !scrolled ? 'nb-top' : 'nb-solid nb-scrolled',
    scrolled && 'nb-scrolled',
  ].filter(Boolean).join(' ');

  const NAV_LINKS = [
    { label: 'Home', path: '/' },
    { label: 'Products', path: '/products' },
    { label: 'Deals', path: '/deals' },
  ];

  return (
    <>
      <nav className={navClass} data-theme={theme}>
        <div className="nb-inner">
          <div className="nb-logo" onClick={() => navigate('/')}>
            <img src={shopping_cart} alt="ShopEZ" className="nb-logo-img" />
            <span className="nb-logo-text">Shop<em>éz</em></span>
          </div>

          <div className="nb-links">
            {NAV_LINKS.map(({ label, path }) => (
              <button
                key={path}
                className={`nb-link${location.pathname === path ? ' active' : ''}`}
                onClick={() => navigate(path)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="nb-search-wrap" ref={searchRef}>
            <form className="nb-search-form" onSubmit={handleSearch}>
              <span className="nb-search-icon-left">
                <SearchIcon size={15} color="var(--muted)" />
              </span>
              <input
                className="nb-search-input"
                type="text"
                placeholder="Search categories…"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => { if (search.trim()) setShowDrop(true); }}
                autoComplete="off"
              />
              <button type="submit" className="nb-search-btn" aria-label="Search">
                <SearchIcon size={15} color="#fff" />
              </button>
            </form>

            {showDrop && (filtered.length > 0 || noResult) && (
              <div className="nb-search-dropdown" ref={dropRef}>
                {noResult ? (
                  <div className="nb-no-result">
                    No category matches &quot;<strong>{search}</strong>&quot;
                    <ImCancelCircle
                      style={{ cursor: 'pointer', flexShrink: 0, color: 'var(--muted)' }}
                      onClick={() => { setNoResult(false); setShowDrop(false); setSearch(''); }}
                    />
                  </div>
                ) : (
                  filtered.map(cat => (
                    <div key={cat} className="nb-dropdown-item" onClick={() => pickCategory(cat)}>
                      <span className="nb-cat-dot" />
                      {cat}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="nb-actions">
            <button className="nb-icon-btn theme-btn" onClick={toggleTheme} title="Toggle theme">
              {theme === 'dark' ? <BsSun size={16}/> : <BsMoonStars size={16}/>}
            </button>

            {usertype ? (
              <>
                <div className="nb-profile-chip" onClick={() => navigate('/profile')}>
                  <div className="nb-profile-avatar">{initials}</div>
                  <span className="nb-profile-name">{username}</span>
                </div>

                <button className="nb-icon-btn" onClick={() => navigate('/cart')} title="Cart">
                  <BsCart3 size={17}/>
                  {cartCount > 0 && (
                    <span className="nb-cart-count">{cartCount > 99 ? '99+' : cartCount}</span>
                  )}
                </button>
              </>
            ) : (
              <button className="nb-signin-btn" onClick={() => navigate('/auth')}>
                Sign In
              </button>
            )}
          </div>
        </div>
      </nav>

      <div className="nb-spacer" />
    </>
  );
};

export default Navbar;