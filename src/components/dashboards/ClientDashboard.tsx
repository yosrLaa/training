import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';
import type { Appointment } from '../../types/index.js';
import { Calendar, Video, MapPin, XCircle, CheckCircle2 } from 'lucide-react';

interface ClientDashboardProps {
  onFindSpecialists: () => void;
}

export const ClientDashboard: React.FC<ClientDashboardProps> = ({ onFindSpecialists }) => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'history' | 'goals'>('upcoming');
  const [goals, setGoals] = useState<string[]>([
    'Stabilize morning energy and metabolic response',
    'Follow clear-skin topical regimen with clinical checks',
  ]);
  const [newGoal, setNewGoal] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const list = await api.getMyAppointments();
      setAppointments(list);
    } catch (err) {
      console.warn('Failed loading client appointments:', err);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleCancelAppointment = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.updateAppointmentStatus(id, 'CANCELLED', 'Cancelled by client request');
      setActionMessage('Your appointment has been cancelled.');
      await loadData();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.trim()) return;
    setGoals([...goals, newGoal.trim()]);
    setNewGoal('');
  };

  const upcomingAppointments = appointments.filter((a) => a.status === 'CONFIRMED' || a.status === 'PENDING');
  const pastAppointments = appointments.filter((a) => a.status === 'COMPLETED' || a.status === 'CANCELLED');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '4px' }}>
            Hello, {user?.firstName}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.925rem' }}>
            Manage your consultations, treatment plans, and health goals.
          </p>
        </div>

        <button className="btn btn-primary btn-sm" onClick={onFindSpecialists}>
          Book a New Consultation
        </button>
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
          <CheckCircle2 size={18} />
          {actionMessage}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--bg-border)', paddingBottom: '8px' }}>
        <button
          className={`btn btn-sm ${activeTab === 'upcoming' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming Consultations ({upcomingAppointments.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'history' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('history')}
        >
          Past Sessions ({pastAppointments.length})
        </button>
        <button
          className={`btn btn-sm ${activeTab === 'goals' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveTab('goals')}
        >
          Wellness Objectives ({goals.length})
        </button>
      </div>

      {/* Upcoming Tab */}
      {activeTab === 'upcoming' && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Scheduled Consultations</h2>
          {upcomingAppointments.length === 0 ? (
            <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <p style={{ marginBottom: '12px' }}>You have no upcoming consultations scheduled.</p>
              <button className="btn btn-secondary btn-sm" onClick={onFindSpecialists}>
                Explore Verified Specialists
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {upcomingAppointments.map((apt) => (
                <div
                  key={apt.id}
                  style={{
                    padding: '18px',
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{apt.professionalName}</span>
                      <span className="badge badge-green">Confirmed</span>
                    </div>

                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                      {apt.serviceTitle} &bull; {apt.durationMinutes} min &bull; {apt.price} {apt.currency}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '0.85rem', color: 'var(--text-subtle)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={14} />
                        {apt.appointmentDate} at {apt.startTime} - {apt.endTime}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        {apt.consultationType === 'VIDEO' ? <Video size={14} /> : <MapPin size={14} />}
                        {apt.consultationType === 'VIDEO' ? 'Telehealth Video' : 'In-Clinic Consultation'}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {apt.meetingLink && (
                      <a
                        href={apt.meetingLink}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary btn-sm"
                      >
                        <Video size={14} />
                        Join Telehealth Room
                      </a>
                    )}
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancelAppointment(apt.id)}
                    >
                      <XCircle size={14} />
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === 'history' && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Consultation History</h2>
          {pastAppointments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', padding: '24px 0', textAlign: 'center' }}>
              No past consultations.
            </p>
          ) : (
            <div className="data-table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Professional</th>
                    <th>Service</th>
                    <th>Status</th>
                    <th>Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {pastAppointments.map((a) => (
                    <tr key={a.id}>
                      <td>{a.appointmentDate}</td>
                      <td>{a.professionalName}</td>
                      <td>{a.serviceTitle}</td>
                      <td>
                        <span className={`badge ${a.status === 'COMPLETED' ? 'badge-blue' : 'badge-rose'}`}>
                          {a.status}
                        </span>
                      </td>
                      <td>{a.price} {a.currency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Goals Tab */}
      {activeTab === 'goals' && (
        <div className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>Personal Wellness & Clinical Goals</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '20px' }}>
            Keep track of health milestones to discuss with your doctors and coaches.
          </p>

          <form onSubmit={handleAddGoal} style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Add a new objective (e.g. Reduce daily inflammation, Improve sleep latency)"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              Add Goal
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {goals.map((g, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: '#f8fafc',
                  border: '1px solid var(--bg-border)',
                }}
              >
                <CheckCircle2 size={18} style={{ color: 'var(--accent-emerald)', flexShrink: 0 }} />
                <span style={{ fontSize: '0.925rem' }}>{g}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
