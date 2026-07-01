import { useContext, useEffect, useState, useMemo, cloneElement } from 'react';
import { GeneralContext } from '../../context/GeneralContext';
import axios from 'axios';
import {
  BsPerson, BsEnvelope, BsBoxSeam, BsBoxArrowRight,
  BsCalendarCheck, BsGeoAlt, BsCreditCard, BsXCircle,
  BsBagCheck, BsSearch, BsFunnel, BsChevronDown
} from 'react-icons/bs';

/* ─── global CSS injected once ─────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300..900&display=swap');
  :root {
    --au:       #3b1a3f;
    --au-mid:   #5c2d66;
    --au-soft:  rgba(59,26,63,0.06);
    --mg:       #c0186c;
    --mg-deep:  #8b0057;
    --mg-glow:  rgba(192,24,108,0.15);
    --gold:     #c9930a;
    --gold-lt:  #f0c040;
    --gold-bg:  rgba(201,147,10,0.10);
    --ink:      #12040e;
    --muted:    #6b5472;
    --surface:  #fdf7ff;
    --card:     #ffffff;
    --border:   rgba(92,45,102,0.13);
    --r-xl:     22px;
    --r-lg:     16px;
    --r-md:     12px;
    --r-sm:     8px;
    --sh-sm:    0 2px 10px rgba(59,26,63,0.07);
    --sh-md:    0 6px 28px rgba(59,26,63,0.10);
    --sh-lg:    0 18px 56px rgba(59,26,63,0.13);
  }
  [data-theme="dark"] {
    --ink:    #f2eaff;
    --muted:  #b09ac0;
    --surface:#130b17;
    --card:   #1c0d24;
    --border: rgba(212,160,23,0.15);
    --au-soft:rgba(212,160,23,0.05);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Inter', sans-serif; }

  @keyframes spin    { to { transform: rotate(360deg); } }
  @keyframes fadeUp  { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:none; } }
  @keyframes pulse   { 0%,100%{opacity:.6} 50%{opacity:1} }

  .pf-order-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--r-xl);
    padding: 22px;
    display: flex;
    gap: 22px;
    box-shadow: var(--sh-sm);
    transition: box-shadow .2s, border-color .2s, transform .2s;
    animation: fadeUp .35s ease both;
  }
  .pf-order-card:hover {
    box-shadow: var(--sh-md);
    border-color: rgba(192,24,108,0.22);
    transform: translateY(-2px);
  }
  .pf-logout-btn:hover  { background: #dc2626 !important; box-shadow: 0 6px 20px rgba(220,38,38,.3) !important; }
  .pf-cancel-btn:hover  { background: rgba(239,68,68,.08) !important; }
  .pf-search:focus      { outline:none; border-color: var(--mg) !important; box-shadow: 0 0 0 3px var(--mg-glow) !important; }
  .pf-filter-btn.active { background: var(--mg) !important; color:#fff !important; border-color: var(--mg) !important; }
  .pf-filter-btn:hover  { border-color: var(--mg) !important; color: var(--mg) !important; }

  .pf-stat-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: var(--r-lg);
    padding: 18px 20px;
    display:flex; align-items:center; gap:14px;
    box-shadow: var(--sh-sm);
  }
  .pf-skeleton {
    background: linear-gradient(90deg, var(--border) 25%, var(--au-soft) 50%, var(--border) 75%);
    background-size: 800px 100%;
    animation: pulse 1.4s infinite;
    border-radius: var(--r-md);
  }
`;

function injectCSS() {
  if (document.getElementById('pf-css')) return;
  const s = document.createElement('style');
  s.id = 'pf-css'; s.textContent = CSS;
  document.head.appendChild(s);
}

/* ─── helpers ───────────────────────────────────────────────── */
const formatINR = (v) =>
  new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(v);

const STATUS_MAP = {
  placed:    { label:'Order Placed',  bg:'rgba(34,197,94,.13)',  color:'#16a34a' },
  success:   { label:'Confirmed',     bg:'rgba(34,197,94,.13)',  color:'#16a34a' },
  transit:   { label:'In Transit',    bg:'rgba(59,130,246,.13)', color:'#2563eb' },
  ship:      { label:'Shipped',       bg:'rgba(59,130,246,.13)', color:'#2563eb' },
  deliver:   { label:'Delivered',     bg:'rgba(201,147,10,.13)', color:'#b45309' },
  cancel:    { label:'Cancelled',     bg:'rgba(239,68,68,.13)',  color:'#dc2626' },
};

function getStatus(raw) {
  if (!raw) return { label:'Processing', bg:'rgba(100,116,139,.12)', color:'#64748b' };
  const key = Object.keys(STATUS_MAP).find(k => raw.toLowerCase().includes(k));
  return key ? STATUS_MAP[key] : { label: raw, bg:'rgba(100,116,139,.12)', color:'#64748b' };
}

/* ─── Status Badge ──────────────────────────────────────────── */
function StatusBadge({ status }) {
  const st = getStatus(status);
  return (
    <span style={{
      padding:'5px 13px', borderRadius:20, fontSize:11, fontWeight:800,
      background: st.bg, color: st.color, letterSpacing:'0.4px',
      textTransform:'uppercase', whiteSpace:'nowrap',
      border:`1px solid ${st.color}22`,
    }}>
      {st.label}
    </span>
  );
}

/* ─── Stat Card ─────────────────────────────────────────────── */
function StatCard({ icon, label, value, accent }) {
  return (
    <div className="pf-stat-card">
      <div style={{
        width:42, height:42, borderRadius:'var(--r-md)', flexShrink:0,
        background:`${accent}18`, border:`1px solid ${accent}30`,
        display:'flex', alignItems:'center', justifyContent:'center',
      }}>
        {cloneElement(icon, { size:18, color: accent })}
      </div>
      <div>
        <div style={{ fontSize:11, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.7px', marginBottom:3 }}>{label}</div>
        <div style={{ fontSize:18, fontWeight:800, color:'var(--ink)', letterSpacing:'-0.3px' }}>{value}</div>
      </div>
    </div>
  );
}

/* ─── Order Card ────────────────────────────────────────────── */
function OrderCard({ order, onCancel, animDelay }) {
  const [expanded, setExpanded] = useState(false);
  const itemPrice = parseInt(order.price - (order.price * (order.discount || 0)) / 100);
  const total = itemPrice * (order.quantity || 1);
  const date  = order.orderDate ? order.orderDate.slice(0, 10) : '—';
  const canCancel = order.orderStatus === 'order placed' || order.orderStatus === 'In-transit';

  return (
    <div className="pf-order-card" style={{ animationDelay:`${animDelay}ms` }}>

      {/* Thumbnail */}
      <div style={{
        width:120, height:130, borderRadius:'var(--r-lg)', overflow:'hidden',
        flexShrink:0, border:'1px solid var(--border)',
        background:'var(--surface)',
      }}>
        <img src={order.mainImg} alt={order.title}
          style={{ width:'100%', height:'100%', objectFit:'cover' }} />
      </div>

      {/* Content */}
      <div style={{ flex:1, minWidth:0, display:'flex', flexDirection:'column', gap:12 }}>

        {/* Title row */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:12 }}>
          <div style={{ flex:1, minWidth:0 }}>
            <h4 style={{ fontSize:16, fontWeight:800, color:'var(--ink)', marginBottom:4, letterSpacing:'-0.2px' }}>
              {order.title}
            </h4>
            <p style={{
              fontSize:12.5, color:'var(--muted)', lineHeight:1.5,
              display:'-webkit-box', WebkitLineClamp:2,
              WebkitBoxOrient:'vertical', overflow:'hidden',
            }}>
              {order.description}
            </p>
          </div>
          <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6, flexShrink:0 }}>
            <StatusBadge status={order.orderStatus} />
            <span style={{ fontSize:15, fontWeight:900, color:'var(--au)', letterSpacing:'-0.2px' }}>
              {formatINR(total)}
            </span>
          </div>
        </div>

        {/* Specs row */}
        <div style={{
          display:'flex', gap:8, flexWrap:'wrap',
        }}>
          {[
            { label:'Size', val: order.size || 'Free' },
            { label:'Qty',  val: `× ${order.quantity || 1}` },
            { label:'Discount', val: order.discount ? `${order.discount}% off` : 'No discount' },
          ].map(({ label, val }) => (
            <div key={label} style={{
              background:'var(--au-soft)', border:'1px solid var(--border)',
              borderRadius:'var(--r-sm)', padding:'4px 10px',
            }}>
              <span style={{ fontSize:10, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.6px', display:'block' }}>{label}</span>
              <span style={{ fontSize:12, fontWeight:700, color:'var(--ink)' }}>{val}</span>
            </div>
          ))}
        </div>

        {/* Expandable delivery info */}
        <button
          onClick={() => setExpanded(p => !p)}
          style={{
            display:'flex', alignItems:'center', gap:6, background:'none',
            border:'none', cursor:'pointer', color:'var(--muted)', fontSize:12,
            fontWeight:600, padding:0, width:'fit-content',
          }}
        >
          <BsChevronDown size={12} style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition:'transform .2s' }} />
          {expanded ? 'Hide' : 'Show'} delivery details
        </button>

        {expanded && (
          <div style={{
            background:'var(--surface)', borderRadius:'var(--r-md)',
            border:'1px solid var(--border)', padding:'14px 16px',
            display:'flex', flexDirection:'column', gap:8, animation:'fadeUp .2s ease',
          }}>
            {[
              { icon:<BsGeoAlt size={13}/>, label:'Deliver To', val:`${order.address}, PIN ${order.pincode}` },
              { icon:<BsCreditCard size={13}/>, label:'Payment', val: order.paymentMethod },
              { icon:<BsCalendarCheck size={13}/>, label:'Ordered', val: date },
            ].map(({ icon, label, val }) => (
              <div key={label} style={{ display:'flex', alignItems:'flex-start', gap:8, fontSize:12.5, color:'var(--muted)' }}>
                <span style={{ color:'var(--mg)', marginTop:2 }}>{icon}</span>
                <span><strong style={{ color:'var(--ink)', fontWeight:700 }}>{label}:</strong> {val}</span>
              </div>
            ))}
          </div>
        )}

        {/* Cancel */}
        {canCancel && (
          <div style={{ paddingTop:6, borderTop:'1px solid var(--border)', display:'flex', justifyContent:'flex-end' }}>
            <button
              className="pf-cancel-btn"
              onClick={() => onCancel(order._id)}
              style={{
                display:'flex', alignItems:'center', gap:6,
                padding:'8px 16px', borderRadius:'var(--r-sm)',
                border:'1px solid #ef4444', background:'transparent',
                color:'#ef4444', fontSize:12, fontWeight:700, cursor:'pointer',
                transition:'all .2s',
              }}
            >
              <BsXCircle size={13} /> Cancel Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ────────────────────────────────────────── */
const Profile = () => {
  injectCSS();

  const { logout, showNotification } = useContext(GeneralContext);

  const username = localStorage.getItem('username') || 'Guest';
  const email    = localStorage.getItem('email')    || '';
  const userId   = localStorage.getItem('userId')   || '';

  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [filter,  setFilter]  = useState('all');  // all | placed | transit | delivered | cancelled

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res  = await axios.get('http://localhost:6001/api/orders/fetch-orders');
      const data = Array.isArray(res.data) ? res.data : [];
      // Filter to current user's orders
      const mine = data.filter(o =>
        (o.userId === userId) || (o.user === userId) || (o.name === username)
      );
      setOrders([...mine].reverse());
      console.log("orders",orders);
      
    } catch (err) {
      console.error(err);
      showNotification?.('Failed to load orders.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const cancelOrder = async (orderId) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await axios.put('http://localhost:6001/api/orders/cancel-order', { orderId });
      showNotification?.('Order cancelled.', 'success');
      setOrders(prev => prev.map(o =>
        o._id === orderId ? { ...o, orderStatus:'Cancelled' } : o
      ));
    } catch (err) {
      showNotification?.(err.response?.data?.message || 'Failed to cancel.', 'error');
    }
  };

  /* derived stats */
  const stats = useMemo(() => ({
    total:     orders.length,
    active:    orders.filter(o => !o.orderStatus?.toLowerCase().includes('cancel')).length,
    delivered: orders.filter(o => o.orderStatus?.toLowerCase().includes('deliver')).length,
    cancelled: orders.filter(o => o.orderStatus?.toLowerCase().includes('cancel')).length,
  }), [orders]);

  /* filtered list */
  const FILTER_KEYS = {
    all:       () => true,
    placed:    o => o.orderStatus?.toLowerCase().includes('place') || o.orderStatus?.toLowerCase().includes('success'),
    transit:   o => o.orderStatus?.toLowerCase().includes('transit') || o.orderStatus?.toLowerCase().includes('ship'),
    delivered: o => o.orderStatus?.toLowerCase().includes('deliver'),
    cancelled: o => o.orderStatus?.toLowerCase().includes('cancel'),
  };

  const visible = useMemo(() => {
    return orders
      .filter(FILTER_KEYS[filter] || FILTER_KEYS.all)
      .filter(o =>
        !search.trim() ||
        o.title?.toLowerCase().includes(search.toLowerCase()) ||
        o.orderStatus?.toLowerCase().includes(search.toLowerCase())
      );
  }, [orders, filter, search]);

  const FILTER_TABS = [
    { key:'all',       label:'All' },
    { key:'placed',    label:'Placed' },
    { key:'transit',   label:'In Transit' },
    { key:'delivered', label:'Delivered' },
    { key:'cancelled', label:'Cancelled' },
  ];

  const initials = username.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div style={{ minHeight:'100vh', background:'var(--surface)', fontFamily:"'Inter',sans-serif", color:'var(--ink)', padding:'40px 28px 80px' }}>
      <div style={{ maxWidth:1260, margin:'0 auto', display:'grid', gridTemplateColumns:'300px 1fr', gap:28, alignItems:'start' }}>

        {/* ── LEFT SIDEBAR ── */}
        <aside style={{ position:'sticky', top:32, display:'flex', flexDirection:'column', gap:16 }}>

          {/* Identity card */}
          <div style={{
            background:'var(--card)', borderRadius:'var(--r-xl)',
            border:'1px solid var(--border)', overflow:'hidden',
            boxShadow:'var(--sh-md)',
          }}>
            {/* Hero banner */}
            <div style={{
              height:80,
              background:'linear-gradient(135deg, var(--au) 0%, var(--au-mid) 50%, var(--mg-deep) 100%)',
              position:'relative',
            }}>
              <div style={{
                position:'absolute', inset:0, opacity:.2,
                backgroundImage:'radial-gradient(circle at 20% 80%, var(--gold-lt) 0%, transparent 50%), radial-gradient(circle at 80% 20%, var(--mg) 0%, transparent 50%)',
              }} />
            </div>

            <div style={{ padding:'0 24px 28px', display:'flex', flexDirection:'column', alignItems:'center' }}>
              {/* Avatar floats over banner */}
              <div style={{
                width:76, height:76, borderRadius:'50%', marginTop:-38,
                background:'linear-gradient(135deg, var(--mg), var(--au-mid))',
                display:'flex', alignItems:'center', justifyContent:'center',
                color:'#fff', fontSize:26, fontWeight:900,
                border:'4px solid var(--card)',
                boxShadow:'var(--sh-md)',
                letterSpacing:'-1px',
              }}>
                {initials || <BsPerson size={28}/>}
              </div>

              <h2 style={{ fontSize:20, fontWeight:900, color:'var(--ink)', marginTop:12, marginBottom:4, letterSpacing:'-0.4px', textAlign:'center' }}>
                {username}
              </h2>

              {/* Premium badge */}
              <span style={{
                background:'linear-gradient(135deg, var(--gold-bg), rgba(201,147,10,0.06))',
                border:'1px solid rgba(201,147,10,0.35)',
                color:'var(--gold)', fontSize:10, fontWeight:800,
                padding:'3px 12px', borderRadius:20, letterSpacing:'1.5px',
                textTransform:'uppercase', marginBottom:20,
              }}>
                ✦ Premium Member
              </span>

              {/* Meta */}
              <div style={{ width:'100%', display:'flex', flexDirection:'column', gap:12, paddingTop:16, borderTop:'1px solid var(--border)' }}>
                {[
                  { icon:<BsEnvelope/>, label:'Email', val: email || '—', accent:'var(--mg)' },
                  { icon:<BsBoxSeam/>,  label:'Total Orders', val:`${stats.total} orders`, accent:'var(--gold)' },
                ].map(({ icon, label, val, accent }) => (
                  <div key={label} style={{ display:'flex', alignItems:'center', gap:12 }}>
                    <div style={{
                      width:34, height:34, borderRadius:'var(--r-sm)', flexShrink:0,
                      background:`${accent}15`, border:`1px solid ${accent}25`,
                      display:'flex', alignItems:'center', justifyContent:'center',
                      color: accent,
                    }}>
                      {icon}
                    </div>
                    <div>
                      <div style={{ fontSize:10, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.6px' }}>{label}</div>
                      <div style={{ fontSize:13, fontWeight:700, color:'var(--ink)', marginTop:1 }}>{val}</div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                className="pf-logout-btn"
                onClick={logout}
                style={{
                  marginTop:20, width:'100%',
                  display:'flex', alignItems:'center', justifyContent:'center', gap:8,
                  padding:'13px', borderRadius:'var(--r-md)', border:'none',
                  background:'#ef4444', color:'#fff',
                  fontSize:13, fontWeight:700, cursor:'pointer',
                  boxShadow:'0 4px 14px rgba(239,68,68,.2)',
                  transition:'all .2s',
                }}
              >
                <BsBoxArrowRight size={16}/> Sign Out
              </button>
            </div>
          </div>

          {/* Stats grid */}
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
            <StatCard icon={<BsBoxSeam/>} label="Total"     value={stats.total}     accent="var(--au-mid)" />
            <StatCard icon={<BsBagCheck/>} label="Active"   value={stats.active}    accent="var(--mg)" />
            <StatCard icon={<BsCalendarCheck/>} label="Done" value={stats.delivered} accent="var(--gold)" />
            <StatCard icon={<BsXCircle/>} label="Cancelled" value={stats.cancelled}  accent="#ef4444" />
          </div>
        </aside>

        {/* ── RIGHT: ORDERS ── */}
        <main style={{ display:'flex', flexDirection:'column', gap:20 }}>

          {/* Header */}
          <div>
            <h1 style={{ fontSize:30, fontWeight:900, color:'var(--ink)', letterSpacing:'-0.7px', marginBottom:4 }}>
              My Orders
            </h1>
            <p style={{ fontSize:14, color:'var(--muted)' }}>
              Showing {visible.length} of {orders.length} orders for <strong style={{ color:'var(--ink)' }}>{username}</strong>
            </p>
          </div>

          {/* Search + Filter bar */}
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {/* Search */}
            <div style={{ position:'relative' }}>
              <BsSearch size={14} style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', color:'var(--muted)' }} />
              <input
                className="pf-search"
                type="text"
                placeholder="Search by product name or status…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  width:'100%', padding:'12px 14px 12px 38px',
                  borderRadius:'var(--r-md)', border:'1.5px solid var(--border)',
                  fontFamily:"'Inter',sans-serif", fontSize:13,
                  color:'var(--ink)', background:'var(--card)',
                  boxShadow:'var(--sh-sm)', transition:'all .2s',
                }}
              />
            </div>

            {/* Filter tabs */}
            <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
              <BsFunnel size={14} style={{ color:'var(--muted)', alignSelf:'center', marginRight:2 }} />
              {FILTER_TABS.map(({ key, label }) => {
                const count = key === 'all' ? orders.length
                  : orders.filter(FILTER_KEYS[key]).length;
                return (
                  <button
                    key={key}
                    className={`pf-filter-btn${filter === key ? ' active' : ''}`}
                    onClick={() => setFilter(key)}
                    style={{
                      padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:700,
                      border:'1.5px solid var(--border)',
                      background: filter === key ? 'var(--mg)' : 'var(--card)',
                      color: filter === key ? '#fff' : 'var(--muted)',
                      cursor:'pointer', transition:'all .18s',
                      display:'flex', alignItems:'center', gap:5,
                    }}
                  >
                    {label}
                    <span style={{
                      background: filter === key ? 'rgba(255,255,255,0.25)' : 'var(--au-soft)',
                      color: filter === key ? '#fff' : 'var(--muted)',
                      borderRadius:20, padding:'1px 7px', fontSize:10, fontWeight:800,
                    }}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Orders list ── */}
          {loading ? (
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {[0,1,2].map(i => (
                <div key={i} className="pf-skeleton" style={{ height:140 }} />
              ))}
            </div>
          ) : visible.length === 0 ? (
            <div style={{
              background:'var(--card)', border:'1px solid var(--border)',
              borderRadius:'var(--r-xl)', padding:'80px 40px',
              display:'flex', flexDirection:'column', alignItems:'center',
              gap:14, textAlign:'center', boxShadow:'var(--sh-sm)',
            }}>
              <div style={{
                width:72, height:72, borderRadius:'var(--r-lg)',
                background:'var(--au-soft)', border:'1px dashed var(--border)',
                display:'flex', alignItems:'center', justifyContent:'center',
              }}>
                <BsBagCheck size={32} color="var(--muted)" />
              </div>
              <h3 style={{ fontSize:18, fontWeight:800, color:'var(--ink)' }}>
                {search || filter !== 'all' ? 'No orders match your filters' : 'No orders yet'}
              </h3>
              <p style={{ fontSize:13, color:'var(--muted)', maxWidth:340, lineHeight:1.6 }}>
                {search || filter !== 'all'
                  ? 'Try adjusting your search or filter to find what you\'re looking for.'
                  : 'When you place an order it will appear here.'}
              </p>
              {(search || filter !== 'all') && (
                <button
                  onClick={() => { setSearch(''); setFilter('all'); }}
                  style={{
                    padding:'9px 20px', borderRadius:'var(--r-md)',
                    border:'1.5px solid var(--border)', background:'transparent',
                    color:'var(--mg)', fontSize:13, fontWeight:700, cursor:'pointer',
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {visible.map((order, idx) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  onCancel={cancelOrder}
                  animDelay={idx * 40}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Profile;
