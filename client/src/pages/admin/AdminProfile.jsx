import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Edit3, Save, Camera, Shield, UserCircle, Mail, Phone,
  MapPin, Calendar, CheckCircle, AlertCircle, LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import '../../styles/AdminProfile.css';
import { useEffect } from 'react';

function InfoRow({ icon, label, value }) {
  return (
    <div className="ap-info-row">
      <div className="ap-info-row__icon">{icon}</div>
      <div>
        <div className="ap-info-row__label">{label}</div>
        <div className="ap-info-row__value">{value}</div>
      </div>
    </div>
  );
}

export default function AdminProfile({ adminProfile, showToast, logout, users = [], orders = [], products = [] }) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);

  // 1. Get userId FIRST before using it
  const userId = localStorage.getItem('userId');

  // 2. Find the user safely
  const user = users.find(u => String(u._id) === String(userId));

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '+91 98765 43210',
    city: 'Mumbai, Maharashtra',
    joined: 'January 2024',
    bio: 'Manages the ShopEZ platform catalogue, orders, and customer relations.',
  });

  // Track saved state separately to allow cancellation
  const [saved, setSaved] = useState({ ...form });

  // 3. Sync incoming data to BOTH form and saved values safely
  useEffect(() => {
    if (user || adminProfile) {
      const updatedData = {
        ...form,
        name: adminProfile?.name || user?.name || form.name,
        email: user?.email || adminProfile?.email || form.email
      };
      setForm(updatedData);
      setSaved(updatedData);
    }
  }, [user, adminProfile]);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved({ ...form });
    setEditing(false);
    showToast('Profile updated successfully.');
  };

  const handleCancel = () => {
    setForm({ ...saved });
    setEditing(false);
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId'); // Clean up userId on logout
      if (logout) logout();
      navigate('/auth');
    }
  };

  const stats = [
    { label: 'Catalog Items',     value: products.length },
    { label: 'Orders Settled',    value: orders.filter(o => o.orderStatus === 'delivered').length },
    { label: 'Users Supervised',  value: users.length },
    { label: 'Server Uptime',     value: '99.9%' },
  ];

  const permissions = [
    ['Product Catalog Management',   true],
    ['Order Ledger Supervision',     true],
    ['User Account Management',      true],
    ['Real-Time Analytics',          true],
    ['Enterprise Billing',           false],
    ['Root Super-Admin Access',      false],
  ];

  return (
    <motion.div
      className="ap-wrap"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Hero Card */}
      <div className="ap-hero">
        <div className="ap-hero__band" />
        <div className="ap-hero__body">
          {/* Avatar */}
          <div className="ap-avatar-wrap">
            <img className="ap-avatar" src="/src/images/user.png" alt={saved.name} />
            <div className="ap-avatar__pulse" />
            <button className="ap-avatar__cam" title="Change Photo">
              <Camera size={13} color="#fff" />
            </button>
          </div>

          {/* Info */}
          <div className="ap-hero__info">
            <h2 className="ap-hero__name">{saved.name || 'Loading...'}</h2>
            <span className="ap-hero__role">
              <Shield size={12} />
              {adminProfile?.role || 'Admin'}
            </span>
            <p className="ap-hero__bio">{saved.bio}</p>
          </div>

          {/* Actions */}
          <div className="ap-hero__actions">
            {!editing && (
              <button className="ap-edit-btn" onClick={() => setEditing(true)}>
                <Edit3 size={14} />
                Edit Profile
              </button>
            )}
            <button className="ap-logout-btn" onClick={handleLogout}>
              <LogOut size={14} />
              Log Out
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="ap-stats-row">
        {stats.map(({ label, value }) => (
          <div key={label} className="ap-stat">
            <div className="ap-stat__value">{value}</div>
            <div className="ap-stat__label">{label}</div>
          </div>
        ))}
      </div>

      {/* Two-column grid */}
      <div className="ap-grid">
        {/* Left: form / info */}
        <div className="ad-form-panel">
          <div className="ad-form-header">
            <div className="ad-form-header__icon ad-form-header__icon--update">
              <UserCircle size={22} />
            </div>
            <div>
              <div className="ad-form-header__title">Profile Details</div>
              <div className="ad-form-header__sub">
                {editing ? 'Edit your details below and save.' : 'Your current account credentials.'}
              </div>
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleSave}>
              <div className="ad-form-grid">
                <div className="ad-form-group">
                  <label className="ad-label">Full Name</label>
                  <input
                    className="ad-input"
                    value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  />
                </div>
                <div className="ad-form-group">
                  <label className="ad-label">Email Address</label>
                  <div className="ad-input-wrap">
                    <Mail size={14} className="ad-input-wrap__icon" />
                    <input
                      className="ad-input ad-input--icon"
                      type="email"
                      value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="ad-form-group">
                  <label className="ad-label">Phone</label>
                  <div className="ad-input-wrap">
                    <Phone size={14} className="ad-input-wrap__icon" />
                    <input
                      className="ad-input ad-input--icon"
                      value={form.phone}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="ad-form-group">
                  <label className="ad-label">City</label>
                  <div className="ad-input-wrap">
                    <MapPin size={14} className="ad-input-wrap__icon" />
                    <input
                      className="ad-input ad-input--icon"
                      value={form.city}
                      onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="ad-form-group ad-form-group--full">
                  <label className="ad-label">Bio</label>
                  <textarea
                    className="ad-textarea"
                    rows={3}
                    value={form.bio}
                    onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
                  />
                </div>
                <div className="ad-form-group ad-form-group--full ap-form-btns">
                  <button type="submit" className="ad-submit-btn ad-submit-btn--add">
                    <Save size={15} />
                    Save Changes
                  </button>
                  <button type="button" className="ap-cancel-btn" onClick={handleCancel}>
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="ap-info-grid">
              <InfoRow icon={<UserCircle size={15} />} label="Full Name"    value={saved.name} />
              <InfoRow icon={<Mail size={15} />}       label="Email"        value={saved.email} />
              <InfoRow icon={<Phone size={15} />}      label="Phone"        value={saved.phone} />
              <InfoRow icon={<MapPin size={15} />}     label="City"         value={saved.city} />
              <InfoRow icon={<Calendar size={15} />}   label="Joined"       value={saved.joined} />
              <InfoRow icon={<Shield size={15} />}     label="Role"         value={adminProfile?.role || 'Admin'} />
            </div>
          )}
        </div>

        {/* Right: permissions */}
        <div className="ad-panel">
          <div className="ad-panel__head">
            <span className="ad-panel__title">
              <span className="ad-panel__dot" />
              Access Permissions
            </span>
          </div>
          <div className="ap-perms">
            {permissions.map(([perm, granted]) => (
              <div key={perm} className="ap-perm-row">
                {granted
                  ? <CheckCircle size={15} color="#10b981" />
                  : <AlertCircle size={15} color="#94a3b8" />}
                <span className={`ap-perm-label${granted ? '' : ' ap-perm-label--off'}`}>
                  {perm}
                </span>
                <span className={`ap-perm-badge${granted ? ' ap-perm-badge--on' : ' ap-perm-badge--off'}`}>
                  {granted ? 'ACTIVE' : 'LOCKED'}
                </span>
              </div>
            ))}
          </div>

          <div className="ap-logout-section">
            <button className="ap-logout-full-btn" onClick={handleLogout}>
              <LogOut size={15} />
              Sign Out of ShopEZ
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}