import { useState, useEffect, useCallback, useContext } from 'react';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, Package, PlusCircle, ShoppingBag, Users,
  Search, ShoppingCart, ChevronRight, CheckCircle, AlertCircle,
} from 'lucide-react';
import { GeneralContext } from '../../context/GeneralContext';

import DashboardOverview from './DashboardOverview';
import ProductList       from './ProductList';
// import OrderList         from './OrderList';
import UserList          from './UserList';
import AdminProfile      from './AdminProfile';
import NewProduct        from './NewProduct';

import '../../styles/AdminDashboard.css';
import AllOrders from './AllOrders';
// import AllProducts from './AllProducts';
// import UpdateProduct from './UpdateProduct';

/* ── Helpers ─────────────────────────────────────────────── */
async function safeFetch(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) return null;
    return await res.json();
  } catch (e) {
    console.error('safeFetch error:', e);
    return null;
  }
}

const NAV = [
  { label: 'Dashboard',   icon: LayoutDashboard, path: '/admin' },
  { label: 'Products',    icon: Package,          path: '/admin/products' },
  { label: 'Add Product', icon: PlusCircle,       path: '/admin/product/new' },
  { label: 'Orders',      icon: ShoppingBag,      path: '/admin/orders' },
  { label: 'Customers',   icon: Users,            path: '/admin/users' },
];

/* ════════════════════════════════════════════════════════════
   ADMIN DASHBOARD – SHELL
═══════════════════════════════════════════════════════════════ */
export default function AdminDashboard() {
  const navigate            = useNavigate();
  const loc                 = useLocation();
  const { username, logout } = useContext(GeneralContext);

  const [searchTerm, setSearchTerm] = useState('');
  const [loading,    setLoading]    = useState(false);
  const [toast,      setToast]      = useState(null);
  const [products,   setProducts]   = useState([]);
  const [orders,     setOrders]     = useState([]);
  const [users,      setUsers]      = useState([]);
  const [stats,      setStats]      = useState({ revenue: 0, salesCount: 0 });

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const fetchData = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) { navigate('/auth'); return; }
    setLoading(true);
    const cfg = { headers: { Authorization: `Bearer ${token}` } };
    const [pData, oData, uData, sData] = await Promise.all([
      safeFetch('http://localhost:6001/api/products/fetch-products', cfg),
      safeFetch('http://localhost:6001/api/orders/fetch-orders',     cfg),
      safeFetch('http://localhost:6001/api/users/fetch-users',       cfg),
    
    ]);
    setProducts(pData || []);
    setOrders(  oData || []);
    setUsers(   uData || []);
    setStats(   sData || { revenue: 0, salesCount: 0 });
    setLoading(false);
  }, [navigate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const activePath = loc.pathname;

  const getTitle = () => {
    if (activePath.includes('/product/update/')) return 'Edit Product';
    const match = [...NAV].reverse().find(n =>
      n.path === '/admin'
        ? activePath === '/admin'
        : activePath.startsWith(n.path)
    );
    if (activePath === '/admin/profile') return 'My Profile';
    return match?.label ?? 'Dashboard';
  };

  const adminProfile = {
    name:   username || 'Vikram Malhotra',
    email:  'v.malhotra@shopez.io',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
    role:   'System Administrator',
  };

  const shared = { products, orders, users, stats, searchTerm, showToast, fetchData, setProducts, setOrders, setUsers };

  return (
    <div className="ad-root">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            className={`ad-toast ad-toast--${toast.type}`}
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0,   scale: 1 }}
            exit={{    opacity: 0, y: -16,  scale: 0.95 }}
            transition={{ duration: 0.22 }}
          >
            {toast.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Sidebar ── */}
      <aside className="ad-sidebar">
        {/* Logo */}
        <div className="ad-logo">
          <div className="ad-logo__mark">
            <ShoppingCart size={18} color="#fff" />
          </div>
          <div>
            <div className="ad-logo__text">ShopEZ</div>
            <div className="ad-logo__sub">Admin Panel</div>
          </div>
        </div>

        <span className="ad-nav-label">Core Modules</span>

        {/* Nav Links */}
        <nav className="ad-nav">
          {NAV.map(({ label, icon: Icon, path }) => {
            const isActive = path === '/admin'
              ? activePath === '/admin'
              : activePath.startsWith(path);
            return (
              <button
                key={path}
                className={`ad-nav__item${isActive ? ' active' : ''}`}
                onClick={() => navigate(path)}
              >
                <Icon size={17} className="ad-nav__icon" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Profile Capsule */}
        <div className="ad-profile-capsule" onClick={() => navigate('/admin/profile')}>
          <div className="ad-profile-capsule__avatar-wrap">
            <img
              className="ad-profile-capsule__avatar"
              src={adminProfile.avatar}
              alt={adminProfile.name}
            />
            <span className="ad-profile-capsule__pulse" />
          </div>
          <div className="ad-profile-capsule__info">
            <div className="ad-profile-capsule__name">{adminProfile.name}</div>
            <div className="ad-profile-capsule__role">{adminProfile.role}</div>
          </div>
          <ChevronRight size={14} className="ad-profile-capsule__arrow" />
        </div>
      </aside>

      {/* ── Main Frame ── */}
      <div className="ad-main">
        <header className="ad-header">
          <div>
            <h1 className="ad-header__title">{getTitle()}</h1>
            <p className="ad-header__sub">ShopEZ merchant operations center</p>
          </div>
          <div className="ad-header__right">
            <div className="ad-search">
              <Search size={14} className="ad-search__icon" />
              <input
                placeholder="Search resources..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </header>

        <div className="ad-content">
          {loading ? (
            <div className="ad-loading">
              <div className="ad-spinner" />
              <span className="ad-loading-text">Synchronizing data...</span>
            </div>
          ) : (
            <Routes>
              <Route index                    element={<DashboardOverview {...shared} />} />
              <Route path="products"          element={<ProductList       {...shared} />} />
              <Route path="product/new"       element={<NewProduct        {...shared} />} />
              <Route path="product/update/:id" element={<NewProduct       {...shared} />} />
              <Route path="orders"            element={<AllOrders         {...shared} />} />
              <Route path="users"             element={<UserList          {...shared} />} />
              {/* <Route path='product/update-product/:id'  element={<UpdateProduct  {...shared}/> }  /> */}
              <Route path="profile"  element={<AdminProfile adminProfile={adminProfile} showToast={showToast} logout={logout} users={users} orders={orders} products={products} />} />
            </Routes>
          )}
        </div>
      </div>
    </div>
  );
}