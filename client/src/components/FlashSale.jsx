import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/FlashSale.css';

const FlashSale = () => {
  const navigate = useNavigate();
  const [flashProducts, setFlashProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Countdown Timer State (Set for a mock midnight deadline)
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 34, seconds: 19 });

  // ⏱️ Countdown Logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.hours === 0 && prev.minutes === 0 && prev.seconds === 0) {
          clearInterval(timer);
          return prev;
        }
        let s = prev.seconds - 1;
        let m = prev.minutes;
        let h = prev.hours;

        if (s < 0) {
          s = 59;
          m -= 1;
        }
        if (m < 0) {
          m = 59;
          h -= 1;
        }
        return { hours: h, minutes: m, seconds: s };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // 📦 Fetch flash sale products (items filtered by heavy discounts)
  useEffect(() => {
    const fetchFlashProducts = async () => {
      try {
        const response = await axios.get('http://localhost:6001/api/products');
        // Filter down to items with a discount property, or slice a subset for testing
        const discountedItems = response.data.slice(0, 6); 
        setFlashProducts(discountedItems);
      } catch (err) {
        console.error("Failed to load flash sales:", err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchFlashProducts();
  }, []);

  // Helper format for clock presentation
  const padZero = (num) => String(num).padStart(2, '0');

  if (loading) return null; // Fades out completely if backend is loading items

  return (
    <div className="flashSaleContainer">
      <div className="flashSale-header">
        <div className="flashSale-title-group">
          <span className="live-badge">LIVE</span>
          <h3>Flash Sale</h3>
        </div>
        
        {/* Countdown Ticker */}
        <div className="flashSale-countdown">
          <span className="countdown-block">{padZero(timeLeft.hours)}</span>:
          <span className="countdown-block">{padZero(timeLeft.minutes)}</span>:
          <span className="countdown-block">{padZero(timeLeft.seconds)}</span>
        </div>
      </div>

      <div className="flashSale-body">
        {flashProducts.map((product) => {
          // Assume dynamic values or compute a standard 30% display value fallback
          const discount = product.discount || 30; 
          
          return (
            <div 
              className="flashSaleCard" 
              key={product._id} 
              onClick={() => navigate(`/product/${product._id}`)}
            >
              <div className="flashSaleCard-imageWrapper">
                <img src={product.image} alt={product.title} loading="lazy" />
                <span className="discount-tag">-{discount}%</span>
              </div>
              
              <div className="flashSaleCard-data">
                <h6 className="product-title">{product.title || product.name}</h6>
                <p className="product-description">{product.description}</p>
                <div className="price-row">
                  <span className="current-price">₹{Math.round(product.price * (1 - discount/100))}</span>
                  <span className="original-price">₹{product.price}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FlashSale;