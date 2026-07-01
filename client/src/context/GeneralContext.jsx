import { createContext, useEffect, useState, useCallback } from 'react';
import axios from "axios";
import { useNavigate } from "react-router-dom";

export const GeneralContext = createContext();

// 🔒 STATIC INTERCEPTOR REGISTRATION
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const GeneralContextProvider = ({ children }) => {
  const navigate = useNavigate();

  // 👤 Synchronized Reactive Identity States
  const [username, setUsername] = useState(() => localStorage.getItem('username') || '');
  const [usertype, setUsertype] = useState(() => localStorage.getItem('usertype') || '');
  const [cartCount, setCartCount] = useState(0);
  const [theme, setTheme] = useState(localStorage.getItem('shopEzTheme') || 'light');

  // 🔔 CUSTOM NOTIFICATIONS STATE TRACKER
  const [notifications, setNotifications] = useState([]);

  // Trigger function to inject a premium animated notification toast overlay
  const showNotification = useCallback((message, type = 'info') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);

    // Auto dismiss window after 3.5 seconds
    setTimeout(() => {
      setNotifications((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Memoizing fetchCartCount ensures we can safely use it inside multiple dependency matrices
  const fetchCartCount = useCallback(async () => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      setCartCount(0);
      return;
    }
    
    try {
      const response = await axios.get('http://localhost:6001/api/cart/fetch-cart');
      if (Array.isArray(response.data)) {
        const userSpecificItems = response.data.filter(item => item.userId === userId);
        setCartCount(userSpecificItems.length);
      }
    } catch (err) {
      console.error("Failed to sync structural cart rows count:", err.message);
    }
  }, []);

  // Fetch cart details safely on initial component mount
  useEffect(() => {
    if (localStorage.getItem('userId')) {
      fetchCartCount();
    }
  }, [fetchCartCount]);

  // Inject the theme variable directly onto the document root element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('shopEzTheme', theme);
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    showNotification(`Switched to ${nextTheme} mode!`, 'info');
  };

  // 🟢 LOGIN FLOW WITH INTEGRATED TOASTS
  const login = async (emailLocal, passwordLocal) => {
    if (!emailLocal || !passwordLocal) {
      showNotification("Email and password are required fields!", "error");
      return;
    }

    try {
      const loginPayload = {
        email: emailLocal.trim(),
        password: passwordLocal
      };

      const res = await axios.post('http://localhost:6001/api/users/login', loginPayload);

      // Commit profile metrics explicitly using uniform lowercase key constraints
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data._id);
      localStorage.setItem('usertype', res.data.usertype);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('email', res.data.email);

      // Update reactive engine contexts instantly
      setUsername(res.data.username);
      setUsertype(res.data.usertype);

      await fetchCartCount();
      showNotification(`Welcome back, ${res.data.username}!`, "success");

      // Enforce clean routing pathways
      if (res.data.usertype?.toLowerCase() === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error("Login authorization track aborted:", err.response?.data || err.message);
      const errorMsg = err.response?.data?.message || "Login failed! Check your credentials.";
      showNotification(errorMsg, "error");
      throw err;
    }
  };

  // 🟢 REGISTRATION FLOW WITH INTEGRATED TOASTS
  const register = async (usernameLocal, emailLocal, passwordLocal, usertypeLocal) => {
    try {
      const registrationPayload = {
        username: usernameLocal,
        email: emailLocal,
        password: passwordLocal,
        usertype: usertypeLocal
      };

      const res = await axios.post('http://localhost:6001/api/users/register', registrationPayload);

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data._id);
      localStorage.setItem('usertype', res.data.usertype);
      localStorage.setItem('username', res.data.username);
      localStorage.setItem('email', res.data.email);

      setUsername(res.data.username);
      setUsertype(res.data.usertype);
      setCartCount(0); 

      showNotification("Account created successfully! Welcome aboard.", "success");

      if (res.data.usertype?.toLowerCase() === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      console.error("Registration engine trace error:", err.response?.data || err.message);
      const errorMsg = err.response?.data?.message || "Registration failed! Account might exist.";
      showNotification(errorMsg, "error");
      throw err;
    }
  };

 // Feedback submission function with integrated toast notifications
const submitFeedback = async (feedbackData) => {
  try {
    // 1. Retrieve the saved JWT token
    const token = localStorage.getItem('token');
    
    // 2. Pass the token securely inside the Authorization header configuration
    const config = {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    };

    const res = await axios.post(
      'http://localhost:6001/api/products/give-feedback', 
      feedbackData, 
      config // Passing config as the 3rd parameter in Axios POST
    );
    
    showNotification("Feedback submitted successfully!", "success");
    return res.data;
  } catch (err) {
    console.error("Feedback submission failed:", err.response?.data || err.message);
    const errorMsg = err.response?.data?.message || "Failed to submit feedback.";
    showNotification(errorMsg, "error");
    throw err;
  }
};

  // 🟢 LOGOUT PIPELINE WITH INTEGRATED TOASTS
  const logout = () => {
    localStorage.clear();
    
    setUsername('');
    setUsertype('');
    setCartCount(0);
    
    showNotification("Logged out successfully.", "info");
    navigate('/');
  };

  return (
    <GeneralContext.Provider 
      value={{
        login, 
        register, 
        logout,
        username, 
        usertype,
        theme,
        cartCount,
        setCartCount,
        notifications,      
      removeNotification,
        fetchCartCount,
        submitFeedback,
        toggleTheme,
        showNotification // Exposed globally so components can throw notifications manually
      }}
    >
      {children}

      {/* GLOBAL NOTIFICATION FLOATING PORTAL */}
      {/* <div className="toast-portal-container">
        {notifications.map((n) => (
          <div key={n.id} className={`custom-toast toast-${n.type}`}>
            <span className="toast-icon">
              {n.type === 'success' && '✓'}
              {n.type === 'error' && '✕'}
              {n.type === 'info' && '✦'}
            </span>
            <p className="toast-message">{n.message}</p>
            <button className="toast-close-btn" onClick={() => removeNotification(n.id)}>×</button>
          </div>
        ))}
      </div> */}
    </GeneralContext.Provider>
  );
};

export default GeneralContextProvider;