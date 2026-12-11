import React from 'react';
import { useAuth } from '../../context/AuthContext.js';
import {
  LayoutDashboard,
  Calendar,
  Users,
  ShieldCheck,
  Palette,
  Sparkles,
  Clock,
  Compass,
  FileText
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onNavigateHome: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab, onNavigateHome }) => {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.role;

  return (
    <aside className="dashboard-sidebar">
      {/* Brand Top */}
      <div
        style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px', cursor: 'pointer', padding: '0 8px' }}
        onClick={onNavigateHome}
      >
        <div className="brand-icon-box" style={{ width: '32px', height: '32px' }}>
          <Sparkles size={18} />
        </div>
        <div>
          <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>Nexus</span>
          <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '1.1rem' }}>Hub</span>
        </div>
      </div>

      {/* Navigation Sections */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-subtle)', textTransform: 'uppercase', padding: '8px 12px' }}>
          {role} Workspace
        </div>

        {/* Dashboard Overview */}
        <button
          className={`btn ${currentTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'overview' ? 'none' : '1px solid transparent' }}
          onClick={() => onSelectTab('overview')}
        >
          <LayoutDashboard size={18} />
          Overview
        </button>

        {/* Appointments (common to all roles) */}
        <button
          className={`btn ${currentTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
          style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'appointments' ? 'none' : '1px solid transparent' }}
          onClick={() => onSelectTab('appointments')}
        >
          <Calendar size={18} />
          Appointments
        </button>

        {/* Professional & Clinic Specifics */}
        {(role === 'PROFESSIONAL' || role === 'CLINIC') && (
          <>
            <button
              className={`btn ${currentTab === 'services' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'services' ? 'none' : '1px solid transparent' }}
              onClick={() => onSelectTab('services')}
            >
              <FileText size={18} />
              Services & Pricing
            </button>

            <button
              className={`btn ${currentTab === 'schedule' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'schedule' ? 'none' : '1px solid transparent' }}
              onClick={() => onSelectTab('schedule')}
            >
              <Clock size={18} />
              Working Hours
            </button>

            <button
              className={`btn ${currentTab === 'customizer' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'customizer' ? 'none' : '1px solid transparent' }}
              onClick={() => onSelectTab('customizer')}
            >
              <Palette size={18} />
              Page Customizer
            </button>
          </>
        )}

        {/* Admin Specifics */}
        {role === 'ADMIN' && (
          <>
            <button
              className={`btn ${currentTab === 'verifications' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'verifications' ? 'none' : '1px solid transparent' }}
              onClick={() => onSelectTab('verifications')}
            >
              <ShieldCheck size={18} />
              Verifications
            </button>

            <button
              className={`btn ${currentTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
              style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'users' ? 'none' : '1px solid transparent' }}
              onClick={() => onSelectTab('users')}
            >
              <Users size={18} />
              User Accounts
            </button>
          </>
        )}

        {/* Client Specifics */}
        {role === 'CLIENT' && (
          <button
            className={`btn ${currentTab === 'explore' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ width: '100%', justifyContent: 'flex-start', border: currentTab === 'explore' ? 'none' : '1px solid transparent' }}
            onClick={onNavigateHome}
          >
            <Compass size={18} />
            Find Specialists
          </button>
        )}
      </div>

      {/* Footer info */}
      <div style={{ borderTop: '1px solid var(--bg-border)', paddingTop: '16px' }}>
        <button
          className="btn btn-secondary btn-sm"
          style={{ width: '100%', justifyContent: 'flex-start', fontSize: '0.8rem' }}
          onClick={onNavigateHome}
        >
          <Compass size={14} />
          Public Directory
        </button>
      </div>
    </aside>
  );
};
