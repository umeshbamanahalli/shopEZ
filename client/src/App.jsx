import { useContext, useEffect } from 'react';
import { Route, Routes, Navigate, useLocation } from 'react-router-dom';
import './App.css';
import './styles/index.css';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './components/Register';
import CustomNotification from './components/CustomNotification';
import Authentication from './pages/Authentication';
import ForgotPassword from './components/ForgotPassword';

import Cart from './pages/customer/Cart';
import Profile from './pages/customer/Profile';
import Products from './components/Products';
import Deals from './pages/customer/Deals';
import CategoryProducts from './pages/customer/CategoryProducts';
import IndividualProduct from './pages/customer/IndividualProduct';

import AdminDashboard from './pages/admin/AdminDashboard';
// import UpdateProduct from './pages/admin/UpdateProduct';

import GeneralContextProvider, { GeneralContext } from './context/GeneralContext';
import { Ad } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { usertype } = useContext(GeneralContext);
  const loadingToken = localStorage.getItem('token');

  if (loadingToken && !usertype) {
    return <div className="app-loading-screen">Verifying credentials...</div>;
  }

  if (!allowedRoles.includes(usertype?.toLowerCase())) {
    return <Navigate to="/auth" replace />;
  }

  return children;
};

function AppContent() {
  const { usertype, fetchCartCount } = useContext(GeneralContext);
  const location = useLocation();

  useEffect(() => {
    if (usertype === 'customer') {
      fetchCartCount();
    }
  }, [usertype, fetchCartCount]);


  useEffect(() => {
    // Map your paths to the titles you want to display
    const titleMap = {
      '/auth': 'ShopEZ | Authentication',
      '/login': 'ShopEZ | Login',
      '/register': 'ShopEZ | Register',
      '/admin/profile': 'ShopEZ | Admin Profile',
    }
    document.title = titleMap[location.pathname] || 'ShopEZ | Welcome';
  }, [location]);

  const hideNavbarOnRoutes = ['/auth', '/register', '/forgot-password'];
  const shouldHideNavbar =
    hideNavbarOnRoutes.includes(location.pathname.toLowerCase()) ||
    location.pathname.toLowerCase().startsWith('/admin');

  return (
    <div className="App">
      <CustomNotification />

      {!shouldHideNavbar && <Navbar />}

      <Routes>
        <Route path="/auth" element={<Authentication />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/deals" element={<Deals />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/product/:id" element={<IndividualProduct />} />
        <Route path="/category/:category" element={<CategoryProducts />} />

        <Route
          path="/cart"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Cart />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/product/update-product/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default function App() {
  return (
    <GeneralContextProvider>
      <AppContent />
    </GeneralContextProvider>
  );
}
