import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';
import type { Appointment, Service, ProfessionalProfile } from '../../types/index.js';
import {
  Calendar,
  Users,
  DollarSign,
  Clock,
  Plus,
  CheckCircle,
  XCircle,
  Video,
  MapPin,
  Palette,
  ExternalLink,
  Trash2
} from 'lucide-react';

interface ProfessionalDashboardProps {
  onOpenCustomizer: () => void;
  onPreviewPublicPage: (prof: ProfessionalProfile) => void;
}

export const ProfessionalDashboard: React.FC<ProfessionalDashboardProps> = ({
  onOpenCustomizer,
  onPreviewPublicPage,
}) => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfessionalProfile | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'appointments' | 'services' | 'schedule'>('overview');
  const [showAddService, setShowAddService] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // New service state
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDuration, setNewDuration] = useState(45);
  const [newPrice, setNewPrice] = useState(90);
  const [newType, setNewType] = useState<'IN_PERSON' | 'VIDEO' | 'HYBRID'>('IN_PERSON');

  const loadData = async () => {
    try {
      const myProfile = await api.getMyProfessionalProfile();
      setProfile(myProfile);

      const [myAppts, myServices] = await Promise.all([
        api.getMyAppointments(),
        api.getServicesByProfessional(myProfile.id),
      ]);

      setAppointments(myAppts);
      setServices(myServices);
    } catch (err) {
      console.warn('Failed loading professional data:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleUpdateStatus = async (appointmentId: string, status: 'COMPLETED' | 'CANCELLED') => {
    try {
      await api.updateAppointmentStatus(appointmentId, status);
      setActionMessage(`Appointment marked as ${status.toLowerCase()}.`);
      await loadData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    try {
      await api.createService({
        title: newTitle,
        description: newDescription,
        durationMinutes: Number(newDuration),
        price: Number(newPrice),
        currency: 'EUR',
        consultationType: newType,
        category: profile.categories[0] || 'general',
        isActive: true,
      });

      setShowAddService(false);
      setNewTitle('');
      setNewDescription('');
      setActionMessage('New service created successfully.');
      await loadData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm('Are you sure you want to remove this service?')) return;
    try {
      await api.deleteService(serviceId);
      setActionMessage('Service removed.');
      await loadData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  if (!profile) {
    return <div style={{ padding: '32px' }}>Loading professional workspace...</div>;
  }

  // Calculate statistics
  const confirmedCount = appointments.filter((a) => a.status === 'CONFIRMED').length;
  const totalRevenue = appointments
    .filter((a) => a.status === 'CONFIRMED' || a.status === 'COMPLETED')
    .reduce((sum, a) => sum + a.price, 0);
  const uniqueClients = new Set(appointments.map((a) => a.clientId)).size;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '4px' }}>
            Welcome, Dr. {user?.firstName} {user?.lastName}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem' }}>
            {profile.title} &bull; Practice in {profile.city}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onPreviewPublicPage(profile)}
          >
            <ExternalLink size={16} />
            View Public Page
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={onOpenCustomizer}
          >
            <Palette size={16} />
            Customize Presentation
          </button>
        </div>
      </div>

      {actionMessage && (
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
          {actionMessage}
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="stat-card">
          <div>
            <div className="stat-label">Active Bookings</div>
            <div className="stat-value">{confirmedCount}</div>
          </div>
          <div className="brand-icon-box" style={{ background: '#0284c7' }}>
            <Calendar size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Total Consulted Clients</div>
            <div className="stat-value">{uniqueClients}</div>
          </div>
          <div className="brand-icon-box" style={{ background: '#059669' }}>
            <Users size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Practice Revenue</div>
            <div className="stat-value">{totalRevenue} €</div>
          </div>
          <div className="brand-icon-box" style={{ background: '#0f172a' }}>
            <DollarSign size={20} />
          </div>
        </div>

        <div className="stat-card">
          <div>
            <div className="stat-label">Active Services</div>
            <div className="stat-value">{services.length}</div>
          </div>
          <div className="brand-icon-box" style={{ background: '#8b5cf6' }}>
            <Clock size={20} />
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--bg-border)', paddingBottom: '8px' }}>
        <button
          className={`btn btn-sm ${activeTab === 'overview' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview & Upcoming
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'appointments' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('appointments')}
        >
          All Appointments ({appointments.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'services' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('services')}
        >
          Services Management ({services.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'schedule' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('schedule')}
        >
          Working Schedule
        </button>
      </div>

      {/* Tab: Upcoming Appointments */}
      {(activeTab === 'overview' || activeTab === 'appointments') && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={20} style={{ color: 'var(--primary)' }} />
              Upcoming Client Consultations
            </h2>
            <span className="badge badge-blue">{appointments.length} total</span>
          </div>

          {appointments.length === 0 ? (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              No appointments booked yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {appointments.map((apt) => (
                <div
                  key={apt.id}
                  style={{
                    padding: '16px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--bg-border)',
                    backgroundColor: '#ffffff',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.05rem' }}>{apt.clientName}</span>
                      <span className={`badge ${apt.status === 'CONFIRMED' ? 'badge-green' : apt.status === 'COMPLETED' ? 'badge-blue' : 'badge-rose'}`}>
                        {apt.status}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                      <strong>{apt.serviceTitle}</strong> &bull; {apt.durationMinutes} min &bull; {apt.price} {apt.currency}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={13} />
                        {apt.appointmentDate} at {apt.startTime}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {apt.consultationType === 'VIDEO' ? <Video size={13} /> : <MapPin size={13} />}
                        {apt.consultationType}
                      </span>
                    </div>

                    {apt.clientNotes && (
                      <p style={{ fontSize: '0.8rem', color: '#475569', marginTop: '6px', fontStyle: 'italic' }}>
                        "Client objective: {apt.clientNotes}"
                      </p>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {apt.meetingLink && apt.status === 'CONFIRMED' && (
                      <a
                        href={apt.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        <Video size={14} />
                        Join Telehealth
                      </a>
                    )}

                    {apt.status === 'CONFIRMED' && (
                      <>
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleUpdateStatus(apt.id, 'COMPLETED')}
                        >
                          <CheckCircle size={14} style={{ color: 'var(--accent-emerald)' }} />
                          Mark Completed
                        </button>
                        <button
                          className="btn btn-sm btn-danger"
                          onClick={() => handleUpdateStatus(apt.id, 'CANCELLED')}
                        >
                          <XCircle size={14} />
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Services Management */}
      {(activeTab === 'overview' || activeTab === 'services') && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '1.2rem' }}>Practice Services & Pricing</h2>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => setShowAddService(true)}
            >
              <Plus size={16} />
              Add New Service
            </button>
          </div>

          {/* Add Service Modal/Drawer */}
          {showAddService && (
            <form
              onSubmit={handleCreateService}
              style={{
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: '#f8fafc',
                border: '1px solid var(--bg-border)',
                marginBottom: '20px',
              }}
            >
              <h3 style={{ fontSize: '1rem', marginBottom: '12px' }}>Define New Service</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label className="form-label">Service Title</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Skin Barrier Evaluation"
                  />
                </div>
                <div>
                  <label className="form-label">Duration (Minutes)</label>
                  <input
                    type="number"
                    min={15}
                    step={15}
                    required
                    className="form-input"
                    value={newDuration}
                    onChange={(e) => setNewDuration(Number(e.target.value))}
                  />
                </div>
                <div>
                  <label className="form-label">Price (EUR)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    className="form-input"
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '12px' }}>
                <label className="form-label">Consultation Mode</label>
                <select
                  className="form-select"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as any)}
                >
                  <option value="IN_PERSON">In-Clinic Only</option>
                  <option value="VIDEO">Telehealth Video</option>
                  <option value="HYBRID">Hybrid (Both In-Clinic and Video)</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label className="form-label">Detailed Description</label>
                <textarea
                  required
                  className="form-textarea"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="What is included in this consultation? (min 10 chars)"
                />
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Service
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowAddService(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Existing Services List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {services.map((s) => (
              <div
                key={s.id}
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--bg-border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '2px' }}>
                    {s.title}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '4px' }}>
                    {s.description}
                  </p>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                    {s.durationMinutes} min &bull; {s.consultationType}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>
                    {s.price} {s.currency}
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    style={{ padding: '6px' }}
                    onClick={() => handleDeleteService(s.id)}
                    title="Delete service"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Weekly Schedule */}
      {activeTab === 'schedule' && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Availability & Working Hours</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '16px' }}>
            These hours define the real-time availability slots clients can book on your public profile.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {profile.schedule.map((sch) => {
              const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
              return (
                <div
                  key={sch.dayOfWeek}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '12px',
                    border: '1px solid var(--bg-border)',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: sch.isOpen ? '#fff' : '#f8fafc',
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{days[sch.dayOfWeek]}</span>
                  <span>
                    {sch.isOpen ? `${sch.openTime} - ${sch.closeTime} (Break: ${sch.breakStart} - ${sch.breakEnd})` : 'Closed'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
