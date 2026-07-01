import { useState, useContext } from 'react';
import { BsEnvelope, BsShieldLock, BsArrowRightCircle, BsEye, BsEyeSlash } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { GeneralContext } from '../context/GeneralContext';

export default function Login() {
  // Pull core authentication and active layout configurations from global context
  const { login, theme } = useContext(GeneralContext);

  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      // Connects directly to backend API auth execution sequences
      await login(email, password);
    } catch (err) {
      console.error("Authentication handshake failure caught:", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Determine dark-mode conditional values dynamically based on theme context states
  const isDark = theme === 'dark';
  const dynamicPageBg = isDark ? '#0f172a' : '#ffffff';
  const dynamicFormSideBg = isDark ? '#1e293b' : '#f8fafc';
  const dynamicCardText = isDark ? '#f8fafc' : '#0f172a';
  const dynamicInputBg = isDark ? '#334155' : '#ffffff';
  const dynamicInputText = isDark ? '#ffffff' : '#0f172a';
  const dynamicBorder = isDark ? '#475569' : '#e2e8f0';

  return(
    
    <div style={{ ...s.splitScreenContainer, backgroundColor: dynamicPageBg }}>
      {/* LEFT SIDE: DESIGN / BRANDING BANNER */}
      <div style={s.bannerSide}>
        <div style={s.bannerOverlay} />
        <div style={s.bannerContent}>
          <div style={s.bannerLogo}>EZ</div>
          <h1 style={s.bannerTitle}>Elevate Your Digital Experience.</h1>
          <p style={s.bannerSubtitle}>
            Join thousands of professionals managing their global asset portfolios with absolute speed and military-grade security encryption.
          </p>
          <div style={s.tagRow}>
            <span style={s.tag}>✦ Lightning Fast</span>
            <span style={s.tag}>✦ End-to-End Secure</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: AUTH FORM CARD */}
      <div style={{ ...s.formSide, backgroundColor: dynamicFormSideBg }}>
        <div style={s.formCardWrapper}>
          
          <div style={s.headerGroup}>
            <h2 style={{ ...s.formTitle, color: dynamicCardText }}>Welcome Back</h2>
            <p style={s.formSubtitle}>Enter your details below to access your workspace.</p>
          </div>

          <form onSubmit={handleSubmit} style={s.form}>
            
            {/* EMAIL INPUT */}
            <div style={s.inputGroup}>
              <label htmlFor="email" style={s.label}>Email Address</label>
              <div style={{
                ...s.inputWrapper,
                backgroundColor: dynamicInputBg,
                borderColor: emailFocused ? '#c0186c' : dynamicBorder,
                boxShadow: emailFocused ? '0 0 0 4px rgba(192, 24, 108, 0.12)' : 'none',
              }}>
                <BsEnvelope style={{ ...s.inputIcon, color: emailFocused || email ? '#c0186c' : '#94a3b8' }} />
                <input
                  type="email"
                  id="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  style={{ ...s.inputField, color: dynamicInputText }}
                  disabled={isSubmitting}
                  required
                />
              </div>
            </div>

            {/* PASSWORD INPUT */}
            <div style={s.inputGroup}>
              <div style={s.labelRow}>
                <label htmlFor="password" style={s.label}>Password</label>
                <span style={s.forgotLink} onClick={()=>navigate("/forgot-password")}>Forgot password?</span>
              </div>
              <div style={{
                ...s.inputWrapper,
                backgroundColor: dynamicInputBg,
                borderColor: passwordFocused ? '#c0186c' : dynamicBorder,
                boxShadow: passwordFocused ? '0 0 0 4px rgba(192, 24, 108, 0.12)' : 'none',
              }}>
                <BsShieldLock style={{ ...s.inputIcon, color: passwordFocused || password ? '#c0186c' : '#94a3b8' }} />
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                  style={{ ...s.inputField, color: dynamicInputText }}
                  disabled={isSubmitting}
                  required
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  style={s.eyeButton}
                >
                  {showPassword ? <BsEyeSlash size={18} color="#64748b" /> : <BsEye size={18} color="#64748b" />}
                </button>
              </div>
            </div>

            {/* REMEMBER ME OPTION */}
            <div style={s.optionsRow}>
              <label style={s.checkboxLabel}>
                <input type="checkbox" style={s.checkbox} />
                Remember this device
              </label>
            </div>

            {/* SUBMIT BUTTON */}
            <button 
              type="submit" 
              disabled={isSubmitting}
              style={{
                ...s.submitBtn,
                backgroundColor: isSubmitting ? '#e879a8' : '#c0186c',
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
            >
              {isSubmitting ? 'Authenticating Securely...' : 'Sign In to Dashboard'}
              {!isSubmitting && <BsArrowRightCircle size={18} />}
            </button>

          </form>

          <p style={s.switchAuthText}>
            Don't have an account yet? <span style={s.registerLink} onClick={() => navigate("/register")}>Create one free</span>
          </p>

        </div>
      </div>

    </div>
  );
}

const s = {
  splitScreenContainer: { display: 'flex', minHeight: '100vh', width: '100vw', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', overflow: 'hidden' },
  bannerSide: { flex: '1.2', position: 'relative', backgroundImage: 'url("https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop")', backgroundSize: 'cover', backgroundPosition: 'center', display: 'flex', alignItems: 'center', padding: '80px' },
  bannerOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'linear-gradient(135deg, rgba(59, 26, 63, 0.92) 0%, rgba(192, 24, 108, 0.45) 100%)', zIndex: 1 },
  bannerContent: { position: 'relative', zIndex: 2, color: '#ffffff', maxWidth: '540px' },
  bannerLogo: { width: '48px', height: '48px', backgroundColor: '#ffffff', color: '#c0186c', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '20px', marginBottom: '40px', boxShadow: '0 10px 25px rgba(0,0,0,0.15)' },
  bannerTitle: { fontSize: '42px', fontWeight: '800', lineHeight: '1.2', letterSpacing: '-1px', marginBottom: '20px' },
  bannerSubtitle: { fontSize: '16px', lineHeight: '1.6', color: '#e2e8f0', marginBottom: '32px' },
  tagRow: { display: 'flex', gap: '16px' },
  tag: { background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(8px)', padding: '8px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '600', letterSpacing: '0.2px' },
  formSide: { flex: '1', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' },
  formCardWrapper: { width: '100%', maxWidth: '420px' },
  headerGroup: { marginBottom: '36px' },
  formTitle: { fontSize: '32px', fontWeight: '800', margin: '0 0 8px 0', letterSpacing: '-0.5px' },
  formSubtitle: { fontSize: '15px', color: '#64748b', margin: 0, lineHeight: '1.5' },
  form: { display: 'flex', flexDirection: 'column', gap: '24px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
  labelRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: '13px', fontWeight: '700', color: '#475569' },
  forgotLink: { fontSize: '13px', color: '#c0186c', fontWeight: '600', cursor: 'pointer' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center', borderRadius: '14px', border: '1px solid #e2e8f0', transition: 'all 0.2s ease' },
  inputIcon: { position: 'absolute', left: '16px', fontSize: '18px', transition: 'color 0.2s ease', pointerEvents: 'none' },
  inputField: { width: '100%', padding: '14px 44px 14px 48px', borderRadius: '14px', border: 'none', background: 'transparent', fontSize: '15px', outline: 'none', fontWeight: '500' },
  eyeButton: { position: 'absolute', right: '16px', border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  optionsRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '-4px' },
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#64748b', fontWeight: '500', cursor: 'pointer' },
  checkbox: { width: '16px', height: '16px', borderRadius: '4px', border: '1px solid #cbd5e1', cursor: 'pointer' },
  submitBtn: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', width: '100%', padding: '15px', borderRadius: '14px', border: 'none', color: '#ffffff', fontSize: '15px', fontWeight: '700', boxShadow: '0 4px 12px rgba(192, 24, 108, 0.25)', transition: 'all 0.2s ease', marginTop: '8px' },
  switchAuthText: { textAlign: 'center', fontSize: '14px', color: '#64748b', marginTop: '32px', fontWeight: '500' },
  registerLink: { color: '#c0186c', fontWeight: '700', cursor: 'pointer', marginLeft: '3px' }
};