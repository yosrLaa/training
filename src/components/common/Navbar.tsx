import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import type { Notification } from '../../types/index.js';
import { api } from '../../services/api.js';
import {
  HeartPulse,
  Bell,
  LogOut,
  LayoutDashboard,
  Compass,
  X
} from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, data?: any) => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenAuth }) => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    if (user) {
      api.getNotifications()
        .then(setNotifications)
        .catch(console.warn);
    } else {
      setNotifications([]);
    }
  }, [user]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = async (id: string) => {
    await api.markNotificationRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const getDashboardView = () => {
    if (!user) return 'explore';
    if (user.role === 'ADMIN') return 'admin-dashboard';
    if (user.role === 'PROFESSIONAL' || user.role === 'CLINIC') return 'prof-dashboard';
    return 'client-dashboard';
  };

  return (
    <header className="public-navbar">
      <div className="container nav-inner">
        {/* Brand */}
        <div
          className="brand-badge"
          style={{ cursor: 'pointer' }}
          onClick={() => onNavigate('explore')}
        >
          <div className="brand-icon-box">
            <HeartPulse size={22} />
          </div>
          <div>
            <span>Nexus</span>
            <span style={{ color: 'var(--primary)', fontWeight: 800 }}>Wellness</span>
          </div>
        </div>

        {/* Navigation links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            className={`btn btn-sm ${currentView === 'explore' ? 'btn-secondary' : ''}`}
            onClick={() => onNavigate('explore')}
            style={{ fontWeight: 600 }}
          >
            <Compass size={16} />
            Explore Directory
          </button>

          {user && (
            <button
              className={`btn btn-sm ${currentView.includes('dashboard') ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => onNavigate(getDashboardView())}
            >
              <LayoutDashboard size={16} />
              Dashboard
            </button>
          )}

          {/* Notifications bell */}
          {user && (
            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-secondary btn-sm"
                style={{ padding: '8px', position: 'relative' }}
                onClick={() => setShowNotifications(!showNotifications)}
                title="Notifications"
              >
                <Bell size={18} />
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: '-4px',
                      right: '-4px',
                      background: 'var(--accent-rose)',
                      color: '#fff',
                      borderRadius: '9999px',
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      width: '18px',
                      height: '18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifications && (
                <div
                  className="card"
                  style={{
                    position: 'absolute',
                    top: '45px',
                    right: 0,
                    width: '340px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    padding: '16px',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 60,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h4 style={{ fontSize: '0.95rem' }}>Notifications</h4>
                    <button
                      onClick={() => setShowNotifications(false)}
                      style={{ color: 'var(--text-muted)' }}
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0' }}>
                      No notifications yet
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => handleMarkAsRead(n.id)}
                          style={{
                            padding: '10px',
                            borderRadius: 'var(--radius-md)',
                            backgroundColor: n.isRead ? '#f8fafc' : '#eff6ff',
                            border: '1px solid',
                            borderColor: n.isRead ? 'var(--bg-border-light)' : '#bfdbfe',
                            cursor: 'pointer',
                            fontSize: '0.85rem',
                          }}
                        >
                          <div style={{ fontWeight: 600, color: 'var(--text-main)', marginBottom: '2px' }}>
                            {n.title}
                          </div>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>{n.message}</p>
                          <span style={{ fontSize: '0.7rem', color: 'var(--text-subtle)', marginTop: '4px', display: 'block' }}>
                            {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* User profile / Authentication actions */}
          {user ? (
            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setShowUserMenu(!showUserMenu)}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px' }}
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.firstName}
                    style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                ) : (
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                      background: 'var(--primary)',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    {user.firstName[0]}
                  </div>
                )}
                <span>{user.firstName}</span>
                <span className="badge badge-neutral" style={{ fontSize: '0.65rem' }}>
                  {user.role}
                </span>
              </button>

              {showUserMenu && (
                <div
                  className="card"
                  style={{
                    position: 'absolute',
                    top: '45px',
                    right: 0,
                    width: '220px',
                    padding: '8px',
                    boxShadow: 'var(--shadow-lg)',
                    zIndex: 60,
                  }}
                >
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--bg-border)' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.firstName} {user.lastName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{user.email}</div>
                  </div>

                  <div style={{ padding: '6px 0' }}>
                    <button
                      className="btn"
                      style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px', fontSize: '0.85rem' }}
                      onClick={() => {
                        setShowUserMenu(false);
                        onNavigate(getDashboardView());
                      }}
                    >
                      <LayoutDashboard size={14} />
                      Dashboard
                    </button>

                    {user.role === 'PROFESSIONAL' && (
                      <button
                        className="btn"
                        style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px', fontSize: '0.85rem' }}
                        onClick={() => {
                          setShowUserMenu(false);
                          onNavigate('customizer');
                        }}
                      >
                        <HeartPulse size={14} />
                        Customize Public Page
                      </button>
                    )}

                    <button
                      className="btn btn-danger"
                      style={{ width: '100%', justifyContent: 'flex-start', padding: '8px 12px', fontSize: '0.85rem', marginTop: '4px' }}
                      onClick={() => {
                        setShowUserMenu(false);
                        logout();
                        onNavigate('explore');
                      }}
                    >
                      <LogOut size={14} />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onOpenAuth('login')}
              >
                Sign In
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onOpenAuth('register')}
              >
                Join Platform
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
};
