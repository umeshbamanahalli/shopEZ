import { useNavigate } from 'react-router-dom';
import '../styles/Footer.css';
import { BsInstagram,BsTwitterX,BsLinkedin,BsGithub } from 'react-icons/bs';

const Footer = () => {
  const navigate = useNavigate();
  const currentYear = new Date().getFullYear();

  // Helper smooth scroll handler for jumping around the homepage catalog feed smoothly
  const handleHomeScroll = (targetId) => {
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  return (
    <footer className="Footer">
      <div className="footer-container">
        
        {/* BRAND & DESCRIPTION COLUMN */}
        <div className="footer-brand-section">
          <h3 className="footer-logo" onClick={() => navigate('/')}>ShopEZ</h3>
          <p className="footer-tagline">Your ultimate multi-vendor destination for curated essentials, trending fits, and lightning-fast checkouts.</p>
          <div className="social-icons-row">
            <span className="social-icon" title="Twitter/X"><BsTwitterX/></span>
            <span className="social-icon" title="Instagram"><BsInstagram/></span>
            <span className="social-icon" title="LinkedIn"><BsLinkedin/></span>
            <span className="social-icon" title="GitHub"><BsGithub/></span>
          </div>
        </div>

        {/* NAVIGATION LINKS GRID MATRIX */}
        <div className="footer-links-grid">
          
          <div className="footer-links-column">
            <h5>Explore</h5>
            <ul>
              <li onClick={() => navigate('/')}>Home Base</li>
              <li onClick={() => handleHomeScroll('products-body')}>Trending Feed</li>
              <li onClick={() => handleHomeScroll('products-body')}>Hot Catalog</li>
            </ul>
          </div>

          <div className="footer-links-column">
            <h5>Account Portal</h5>
            <ul>
              <li onClick={() => navigate('/cart')}>My Cart</li>
              <li onClick={() => navigate('/profile')}>User Profile</li>
              <li onClick={() => navigate('/profile?tab=orders')}>Track Orders</li>
            </ul>
          </div>

          <div className="footer-links-column">
            <h5>Tech Hub</h5>
            <ul>
              <li onClick={() => navigate('/category/Electronics')}>Electronics</li>
              <li onClick={() => navigate('/category/mobiles')}>Mobiles</li>
              <li onClick={() => navigate('/category/Electronics')}>Laptops</li>
            </ul>
          </div>

          <div className="footer-links-column">
            <h5>Lifestyle</h5>
            <ul>
              <li onClick={() => navigate('/category/Fashion')}>Fashion</li>
              <li onClick={() => navigate('/category/Groceries')}>Groceries</li>
              <li onClick={() => navigate('/category/Sports-Equipment')}>Sports Gear</li>
            </ul>
          </div>

        </div>
      </div>

      {/* METRIC BOTTOM BAR SEPARATOR */}
      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <p>&copy; {currentYear} ShopEZ Labs. All architectural rights reserved.</p>
          <div className="footer-legal-links">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;