import React from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { ShieldCheck, UserCheck, Stethoscope, Apple, Building2, User, Sparkles } from 'lucide-react';

interface DemoSwitcherProps {
  onExploreClick: () => void;
}

export const DemoSwitcher: React.FC<DemoSwitcherProps> = ({ onExploreClick }) => {
  const { user, switchDemoAccount, logout } = useAuth();

  return (
    <div className="demo-switcher-bar">
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Sparkles size={14} style={{ color: '#38bdf8' }} />
        <span style={{ fontWeight: 600, color: '#94a3b8' }}>Persona Switcher:</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <button
          className={`demo-pill ${user?.role === 'ADMIN' ? 'active' : ''}`}
          onClick={() => switchDemoAccount('ADMIN')}
          title="Super Admin view"
        >
          <ShieldCheck size={12} style={{ display: 'inline', marginRight: 4 }} />
          Admin
        </button>

        <button
          className={`demo-pill ${user?.email === 'dr.elena@skinclinic.com' ? 'active' : ''}`}
          onClick={() => switchDemoAccount('DERMO')}
          title="Dr. Elena Vance (Dermatologist)"
        >
          <Stethoscope size={12} style={{ display: 'inline', marginRight: 4 }} />
          Dermatologist
        </button>

        <button
          className={`demo-pill ${user?.email === 'marcus.coach@vitality.com' ? 'active' : ''}`}
          onClick={() => switchDemoAccount('NUTRITION')}
          title="Marcus Chen (Nutrition Coach)"
        >
          <Apple size={12} style={{ display: 'inline', marginRight: 4 }} />
          Nutrition Coach
        </button>

        <button
          className={`demo-pill ${user?.role === 'CLINIC' ? 'active' : ''}`}
          onClick={() => switchDemoAccount('CLINIC')}
          title="Lumina Clinic Admin"
        >
          <Building2 size={12} style={{ display: 'inline', marginRight: 4 }} />
          Clinic
        </button>

        <button
          className={`demo-pill ${user?.role === 'CLIENT' ? 'active' : ''}`}
          onClick={() => switchDemoAccount('CLIENT')}
          title="Sophie Martin (Patient/Client)"
        >
          <User size={12} style={{ display: 'inline', marginRight: 4 }} />
          Client
        </button>

        <button
          className={`demo-pill ${user?.email === 'lucas.dermo@test.com' ? 'active' : ''}`}
          onClick={() => switchDemoAccount('PENDING')}
          title="Dr. Lucas Meyer (Pending Verification)"
        >
          <UserCheck size={12} style={{ display: 'inline', marginRight: 4 }} />
          Pending Prof
        </button>

        <button
          className="demo-pill"
          onClick={() => {
            logout();
            onExploreClick();
          }}
          title="Public Visitor (Logged out)"
          style={{ background: '#334155' }}
        >
          Public Visitor
        </button>
      </div>

      <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
        Current: <strong style={{ color: '#ffffff' }}>{user ? `${user.firstName} (${user.role})` : 'Guest'}</strong>
      </div>
    </div>
  );
};
