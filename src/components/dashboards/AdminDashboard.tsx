import React, { useState, useEffect } from 'react';
import { api } from '../../services/api.js';
import type { User, Appointment, VerificationStatus } from '../../types/index.js';
import {
  Users,
  ShieldAlert,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
  Stethoscope
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [pendingVerifications, setPendingVerifications] = useState<any[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'verifications' | 'users' | 'appointments'>('overview');
  const [reviewNote, setReviewNote] = useState<{ [id: string]: string }>({});
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [statsData, verifsData, usersData, apptsData] = await Promise.all([
        api.getAdminStats(),
        api.getAdminVerifications(),
        api.getAllUsers(),
        api.getAllAppointments(),
      ]);
      setStats(statsData);
      setPendingVerifications(verifsData);
      setUsers(usersData);
      setAppointments(apptsData);
    } catch (err) {
      console.warn('Failed loading admin data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleReview = async (id: string, status: VerificationStatus) => {
    try {
      const notes = reviewNote[id] || (status === 'VERIFIED' ? 'Credentials verified by administrative review.' : 'Incomplete documentation.');
      await api.reviewProfessional(id, status, notes);
      setActionSuccess(`Professional registration ${status.toLowerCase()} successfully.`);
      await loadData();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleToggleUser = async (id: string, currentStatus: boolean) => {
    try {
      await api.toggleUserStatus(id, !currentStatus);
      setActionSuccess(`User account status updated.`);
      await loadData();
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Welcome */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '4px' }}>Platform Administration</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem' }}>
            Ecosystem oversight, credential verifications, and platform analytics.
          </p>
        </div>
      </div>

      {actionSuccess && (
        <div
          style={{
            padding: '12px 16px',
            backgroundColor: 'var(--accent-emerald-light)',
            color: 'var(--accent-emerald)',
            borderRadius: 'var(--radius-md)',
            fontWeight: 600,
            fontSize: '0.9rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <CheckCircle size={18} />
          {actionSuccess}
        </div>
      )}

      {/* KPI Stats Cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
          <div className="stat-card">
            <div>
              <div className="stat-label">Total Users</div>
              <div className="stat-value">{stats.totalUsers}</div>
            </div>
            <div className="brand-icon-box" style={{ background: '#0284c7' }}>
              <Users size={20} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Verified Specialists</div>
              <div className="stat-value">{stats.verifiedProfessionals}</div>
            </div>
            <div className="brand-icon-box" style={{ background: '#059669' }}>
              <Stethoscope size={20} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Pending Verifications</div>
              <div className="stat-value" style={{ color: stats.pendingVerifications > 0 ? '#d97706' : 'inherit' }}>
                {stats.pendingVerifications}
              </div>
            </div>
            <div className="brand-icon-box" style={{ background: '#d97706' }}>
              <ShieldAlert size={20} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Total Appointments</div>
              <div className="stat-value">{stats.totalAppointments}</div>
            </div>
            <div className="brand-icon-box" style={{ background: '#8b5cf6' }}>
              <Calendar size={20} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Platform Volume</div>
              <div className="stat-value">{stats.totalRevenue} €</div>
            </div>
            <div className="brand-icon-box" style={{ background: '#0f172a' }}>
              <DollarSign size={20} />
            </div>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--bg-border)', paddingBottom: '8px' }}>
        <button
          className={`btn btn-sm ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview & Quick Queue
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'verifications' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('verifications')}
        >
          Pending Verifications ({pendingVerifications.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'users' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('users')}
        >
          User Accounts ({users.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('appointments')}
        >
          Appointments ({appointments.length})
        </button>
      </div>

      {/* Tab: Verifications Queue */}
      {(activeTab === 'overview' || activeTab === 'verifications') && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={20} style={{ color: '#d97706' }} />
              Professional Verification Queue
            </h2>
            <span className="badge badge-amber">{pendingVerifications.length} pending review</span>
          </div>

          {pendingVerifications.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <CheckCircle size={36} style={{ color: 'var(--accent-emerald)', margin: '0 auto 8px' }} />
              <p>No pending professional verifications. All providers have been evaluated.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {pendingVerifications.map((item) => (
                <div
                  key={item.id}
                  style={{
                    padding: '20px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid #fef3c7',
                    backgroundColor: '#fffdfa',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
                        {item.firstName} {item.lastName}
                      </h3>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        {item.title} &bull; {item.city}, {item.country} &bull; {item.email}
                      </p>
                    </div>
                    <span className="badge badge-amber">Registration Submitted</span>
                  </div>

                  <div style={{ fontSize: '0.875rem', color: '#334155' }}>
                    <strong>License / Registry:</strong> {item.licenseNumber || 'None provided'} &bull;{' '}
                    <strong>Experience:</strong> {item.experienceYears} years
                  </div>

                  <div style={{ fontSize: '0.875rem', color: '#475569', lineHeight: 1.5, backgroundColor: '#f8fafc', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                    <strong>Bio & Background:</strong> {item.biography}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '4px', flexWrap: 'wrap' }}>
                    <input
                      type="text"
                      placeholder="Optional feedback / verification note..."
                      className="form-input"
                      style={{ flex: 1, minWidth: '220px' }}
                      value={reviewNote[item.id] || ''}
                      onChange={(e) => setReviewNote({ ...reviewNote, [item.id]: e.target.value })}
                    />
                    <button
                      className="btn btn-sm btn-primary"
                      style={{ backgroundColor: 'var(--accent-emerald)', borderColor: 'var(--accent-emerald)' }}
                      onClick={() => handleReview(item.id, 'VERIFIED')}
                    >
                      <CheckCircle size={14} />
                      Approve & Verify
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleReview(item.id, 'REJECTED')}
                    >
                      <XCircle size={14} />
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Users Management */}
      {(activeTab === 'overview' || activeTab === 'users') && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Registered Platform Accounts</h2>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Contact</th>
                  <th>Account Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.firstName} {u.lastName}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{u.role}</span>
                    </td>
                    <td>{u.phoneNumber || 'N/A'}</td>
                    <td>
                      <span className={`badge ${u.isActive ? 'badge-green' : 'badge-rose'}`}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td>
                      {u.role !== 'ADMIN' && (
                        <button
                          className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-secondary'}`}
                          onClick={() => handleToggleUser(u.id, u.isActive)}
                        >
                          {u.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: All Platform Appointments */}
      {(activeTab === 'appointments') && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Platform Consultations Monitor</h2>
          <div className="data-table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Client</th>
                  <th>Professional</th>
                  <th>Service</th>
                  <th>Price</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.appointmentDate}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.startTime} - {a.endTime}</div>
                    </td>
                    <td>{a.clientName}</td>
                    <td>{a.professionalName}</td>
                    <td>{a.serviceTitle}</td>
                    <td><strong>{a.price} {a.currency}</strong></td>
                    <td>
                      <span className={`badge ${a.status === 'CONFIRMED' ? 'badge-green' : a.status === 'PENDING' ? 'badge-amber' : a.status === 'COMPLETED' ? 'badge-blue' : 'badge-rose'}`}>
                        {a.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
