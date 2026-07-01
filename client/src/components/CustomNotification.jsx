import { useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { GeneralContext } from '../context/GeneralContext';

export default function CustomNotification() {
  // Pull notifications and manual close handler from your global context
  const { notifications, removeNotification } = useContext(GeneralContext);

  // Helper to map icon assets dynamically
  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle2 size={18} color="#10b981" />;
      case 'error': return <AlertCircle size={18} color="#ef4444" />;
      default: return <Info size={18} color="#2563eb" />;
    }
  };

  return (
    <div style={s.portalContainer}>
      <AnimatePresence>
        {notifications.map((n) => (
          <motion.div
            key={n.id}
            layout
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 80, scale: 0.95, transition: { duration: 0.2 } }}
            style={{ ...s.toast, ...s[n.type] }}
          >
            <div style={s.iconWrapper}>{getIcon(n.type)}</div>
            <p style={s.message}>{n.message}</p>
            <button style={s.closeBtn} onClick={() => removeNotification(n.id)}>
              <X size={16} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// 💅 CLEAN INLINE ARCHITECTURE STYLES
const s = {
  portalContainer: {
    position: 'fixed',
    top: '24px',
    right: '24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    zIndex: 99999,
    pointerEvents: 'none' // Ensures background clicks drop through layout areas safely
  },
  toast: {
    pointerEvents: 'auto', // Re-enables interactions inside individual toast pills
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    minWidth: '320px',
    maxWidth: '420px',
    padding: '14px 16px',
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    boxShadow: '0 10px 15px -3px rgba(15, 23, 42, 0.06), 0 4px 6px -2px rgba(15, 23, 42, 0.02)',
    border: '1px solid #e2e8f0'
  },
  success: { borderLeft: '4px solid #10b981' },
  error: { borderLeft: '4px solid #ef4444' },
  info: { borderLeft: '4px solid #2563eb' },
  iconWrapper: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  message: { margin: 0, flex: 1, fontSize: '14px', fontWeight: '500', color: '#334155', lineHeight: '1.4' },
  closeBtn: { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', padding: '2px', transition: 'color 0.2s' }
};