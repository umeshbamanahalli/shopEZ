import { useContext, useState } from 'react';
import { GeneralContext } from '../context/GeneralContext';
import { 
  BsArrowRightCircle, 
  BsPerson, 
  BsEnvelope, 
  BsShieldLock, 
  BsBagCheck, 
  BsSliders 
} from 'react-icons/bs'; 
import '../styles/Authentication.css';

const Register = ({ setIsLogin }) => {
  // Pull core registration execution engine and active theme state
  const { register, theme } = useContext(GeneralContext);

  const [localUsername, setLocalUsername] = useState('');
  const [localEmail, setLocalEmail] = useState('');
  const [localPassword, setLocalPassword] = useState('');
  const [localUsertype, setLocalUsertype] = useState('customer'); 
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      await register(localUsername, localEmail, localPassword, localUsertype);
    } catch (err) {
      console.error("Registration request failed:", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Append theme flags contextually to structural boundaries
  const isDark = theme === 'dark';
  const themeClass = isDark ? 'dark-mode-context' : 'light-mode-context';

  return (
    <div className={`auth-viewport-container ${themeClass}`}>
      
      {/* LEFT SIDE: DESIGN / BRANDING BANNER */}
      <div className={`banner-side ${localUsertype === 'admin' ? 'admin-theme' : 'customer-theme'}`}>
        <div className="banner-overlay" />
        <div className="banner-content">
          <div className="banner-logo">EZ</div>
          
          {localUsertype === 'admin' ? (
            <>
              <h1 className="banner-title">Control & Command Your Marketplace.</h1>
              <p className="banner-subtitle">
                Access advanced inventory matrixes, real-time analytics updates, corporate logistics management, and security parameter settings.
              </p>
              <div className="tag-row">
                <span className="tag">✦ Admin Portal</span>
                <span className="tag">✦ Management Metrics</span>
              </div>
            </>
          ) : (
            <>
              <h1 className="banner-title">Discover a Seamless Shopping Era.</h1>
              <p className="banner-subtitle">
                Unlock customized product feeds, fast one-click checkouts, personalized order tracking pipelines, and exclusive insider pricing.
              </p>
              <div className="tag-row">
                <span className="tag">✦ Consumer Dashboard</span>
                <span className="tag">✦ Elite Experience</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* RIGHT SIDE: AUTH FORM CARD */}
      <div className="form-side">
        <div className="auth-card-wrapper">
          
          <div className="auth-card-header">
            <h2>Create Account</h2>
            <p>Join ShopEZ to unlock personalized dashboards and catalogs</p>
          </div>

          <form className="auth-form-body" onSubmit={handleRegister}>
            
            {/* ROLE REGISTRATION INTERACTIVE CARDS */}
            <div className="custom-input-group">
              <label className="input-field-label">Account Purpose</label>
              <div className="role-selection-grid">
                
                {/* Customer Option Card */}
                <div 
                  className={`role-option-card ${localUsertype === 'customer' ? 'active-customer' : ''}`}
                  onClick={() => !isSubmitting && setLocalUsertype('customer')}
                >
                  <div className="role-icon-badge"><BsBagCheck /></div>
                  <div className="role-info">
                    <h3>Customer</h3>
                    <p>Shop Products</p>
                  </div>
                </div>

                {/* Admin Option Card */}
                <div 
                  className={`role-option-card ${localUsertype === 'admin' ? 'active-admin' : ''}`}
                  onClick={() => !isSubmitting && setLocalUsertype('admin')}
                >
                  <div className="role-icon-badge"><BsSliders /></div>
                  <div className="role-info">
                    <h3>Admin</h3>
                    <p>Manage Portal</p>
                  </div>
                </div>

              </div>
            </div>

            {/* USERNAME INPUT FIELD */}
            <div className="custom-input-group">
              <label htmlFor="authUsernameInput" className="input-field-label">Username</label>
              <div className={`input-icon-wrapper ${localUsername ? 'field-active' : ''}`}>
                <BsPerson className="field-decorator-icon" />
                <input
                  type="text"
                  id="authUsernameInput"
                  className="custom-form-input"
                  placeholder="johndoe"
                  value={localUsername}
                  onChange={(e) => setLocalUsername(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            {/* EMAIL INPUT FIELD */}
            <div className="custom-input-group">
              <label htmlFor="authEmailInput" className="input-field-label">Email Address</label>
              <div className={`input-icon-wrapper ${localEmail ? 'field-active' : ''}`}>
                <BsEnvelope className="field-decorator-icon" />
                <input
                  type="email"
                  id="authEmailInput"
                  className="custom-form-input"
                  placeholder="name@example.com"
                  value={localEmail}
                  onChange={(e) => setLocalEmail(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            {/* PASSWORD INPUT FIELD */}
            <div className="custom-input-group">
              <label htmlFor="authPasswordInput" className="input-field-label">Password</label>
              <div className={`input-icon-wrapper ${localPassword ? 'field-active' : ''}`}>
                <BsShieldLock className="field-decorator-icon" />
                <input
                  type="password"
                  id="authPasswordInput"
                  className="custom-form-input"
                  placeholder="••••••••"
                  value={localPassword}
                  onChange={(e) => setLocalPassword(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>
            
            {/* ACTION SUBMIT CONTAINER SIGN-UP */}
            <button 
              type="submit" 
              className={`auth-action-submit-btn ${isSubmitting ? 'btn-processing' : ''} ${localUsertype === 'admin' ? 'admin-btn' : ''}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="auth-spinner-element">
                  <div className="double-bounce1"></div>
                  <div className="double-bounce2"></div>
                </div>
              ) : (
                <>
                  <span>Create Free Account</span>
                  <BsArrowRightCircle className="btn-arrow-icon" />
                </>
              )}
            </button>

            {/* INTERACTIVE TOGGLE SWITCH */}
            <p className="auth-switch-prompt-text">
              Already registered?{' '}
              <span 
                className="auth-toggle-action-link" 
                onClick={() => !isSubmitting && setIsLogin(true)}
              >
                Login here
              </span>
            </p>
          </form>

        </div>
      </div>

    </div>
  );
};

export default Register;