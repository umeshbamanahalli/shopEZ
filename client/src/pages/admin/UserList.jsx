import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Users, Shield, Mail, Eye, X, Calendar, Phone, MapPin } from 'lucide-react';
import '../../styles/UserList.css';

const AVATAR_COLORS = [
  { bg: 'rgba(59, 130, 246, 0.15)', fg: '#3b82f6' },
  { bg: 'rgba(147, 51, 234, 0.15)', fg: '#a855f7' },
  { bg: 'rgba(5, 150, 105, 0.15)', fg: '#10b981' },
  { bg: 'rgba(234, 88, 12, 0.15)', fg: '#f97316' },
  { bg: 'rgba(220, 38, 36, 0.15)', fg: '#ef4444' },
];

export default function UserList({ users, showToast, setUsers }) {
  const [selectedUser, setSelectedUser] = useState(null);

  const handleDelete = (id) => {
    if (!window.confirm('Permanently remove this user account?')) return;
    setUsers(prev => prev.filter(u => (u._id || u.id) !== id));
    showToast('User account removed.');
    setSelectedUser(null);
  };

  // Admin accounts are managed elsewhere — only show ordinary customers here
  const visibleUsers = (users || []).filter(
    (u) => (u.usertype || 'customer').toLowerCase() !== 'admin'
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="ul-wrapper"
    >
      <div className="ad-panel">
        <div className="ad-panel__head">
          <div className="ad-panel__title-group">
            <div className="ad-panel__icon-wrap">
              <Users size={18} />
            </div>
            <div className="ad-panel__title-stack">
              <span className="ad-panel__eyebrow">Identity Management</span>
              <h2 className="ad-panel__title">Registered Customers</h2>
            </div>
          </div>
          <span className="ad-count-badge">{visibleUsers.length} Users Available</span>
        </div>

        {visibleUsers.length === 0 ? (
          <div className="ul-empty">
            <Users size={40} className="ul-empty-icon" />
            <p>No user accounts registered in system indices.</p>
          </div>
        ) : (
          <div className="ad-table-responsive">
            <table className="ad-table">
              <thead>
                <tr>
                  <th><Users size={13} style={{ marginRight: '6px' }} /> Profile Identity</th>
                  <th><Mail size={13} style={{ marginRight: '6px' }} /> Email Address</th>
                  <th><Shield size={13} style={{ marginRight: '6px' }} /> Clearance Access</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleUsers.map((user, i) => {
                  const uid = user._id || user.id;
                  const name = user.name || user.username || 'Unknown Record';
                  const initial = name[0].toUpperCase();
                  const color = AVATAR_COLORS[i % AVATAR_COLORS.length];
                  const userRole = user.role || 'Customer';

                  return (
                    <tr key={uid} className="ul-row" onClick={() => setSelectedUser(user)}>
                      <td>
                        <div className="ul-user-cell">
                          <div
                            className="ad-avatar-initial"
                            style={{ background: color.bg, color: color.fg, borderColor: color.fg }}
                          >
                            {initial}
                          </div>
                          <div className="ad-cell-primary-stack">
                            <span className="ad-cell-primary">{name}</span>
                            <span className="ad-cell-id">ID: {uid}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="ul-email">{user.email}</span>
                      </td>
                      <td>
                        <span className="ul-role-badge role-customer">
                          {userRole}
                        </span>
                      </td>
                      <td>
                        <div className="ad-actions" onClick={(e) => e.stopPropagation()}>
                          <button
                            className="ad-icon-btn ad-icon-btn--view"
                            onClick={() => setSelectedUser(user)}
                            title="View User Profile"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            className="ad-icon-btn ad-icon-btn--delete"
                            onClick={() => handleDelete(uid)}
                            title="Purge User Account"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ─── USER PROFILE MODAL ─── */}
      {selectedUser && (() => {
        const user = selectedUser;
        const uid = user._id || user.id;
        const name = user.name || user.username || 'Unknown Record';
        const initial = name[0].toUpperCase();
        const color = AVATAR_COLORS[visibleUsers.findIndex(u => (u._id || u.id) === uid) % AVATAR_COLORS.length] || AVATAR_COLORS[0];

        return (
          <div className="ul-modal-backdrop" onClick={() => setSelectedUser(null)}>
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="ul-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button className="ul-modal-close" onClick={() => setSelectedUser(null)}>
                <X size={16} />
              </button>

              <div className="ul-modal-header">
                <div
                  className="ul-modal-avatar"
                  style={{ background: color.bg, color: color.fg, borderColor: color.fg }}
                >
                  {initial}
                </div>
                <div>
                  <h3 className="ul-modal-name">{name}</h3>
                  <span className="ul-role-badge role-customer">{user.role || 'Customer'}</span>
                </div>
              </div>

              <div className="ul-modal-body">
                <div className="ul-modal-row">
                  <Mail size={15} />
                  <div>
                    <span className="ul-modal-label">Email Address</span>
                    <span className="ul-modal-value">{user.email || 'Not provided'}</span>
                  </div>
                </div>
                <div className="ul-modal-row">
                  <Phone size={15} />
                  <div>
                    <span className="ul-modal-label">Phone Number</span>
                    <span className="ul-modal-value">{user.mobile || user.phone || 'Not provided'}</span>
                  </div>
                </div>
                <div className="ul-modal-row">
                  <MapPin size={15} />
                  <div>
                    <span className="ul-modal-label">Address</span>
                    <span className="ul-modal-value">{user.address || 'Not provided'}</span>
                  </div>
                </div>
                <div className="ul-modal-row">
                  <Calendar size={15} />
                  <div>
                    <span className="ul-modal-label">Joined</span>
                    <span className="ul-modal-value">
                      {user.createdAt ? user.createdAt.slice(0, 10) : 'Unknown'}
                    </span>
                  </div>
                </div>
                <div className="ul-modal-row">
                  <Shield size={15} />
                  <div>
                    <span className="ul-modal-label">Account ID</span>
                    <span className="ul-modal-value ul-modal-mono">{uid}</span>
                  </div>
                </div>
              </div>

              <div className="ul-modal-footer">
                <button
                  className="ul-modal-delete-btn"
                  onClick={() => handleDelete(uid)}
                >
                  <Trash2 size={14} /> Remove Account
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}
    </motion.div>
  );
}