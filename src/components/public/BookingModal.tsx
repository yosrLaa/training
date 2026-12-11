import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import type { ProfessionalProfile, Service, ConsultationType } from '../../types/index.js';
import { api } from '../../services/api.js';
import { X, Clock, Video, MapPin, AlertCircle } from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  professional: ProfessionalProfile;
  initialService?: Service;
  onClose: () => void;
  onSuccess: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  professional,
  initialService,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [selectedService, setSelectedService] = useState<Service | null>(initialService || null);
  const [appointmentDate, setAppointmentDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [consultationType, setConsultationType] = useState<ConsultationType>(
    initialService?.consultationType === 'VIDEO' ? 'VIDEO' : 'IN_PERSON'
  );
  const [clientNotes, setClientNotes] = useState('');
  const [clientPhone, setClientPhone] = useState(user?.phoneNumber || '');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch slots whenever professional or date changes
  useEffect(() => {
    if (!isOpen || !professional || !appointmentDate) return;
    setLoadingSlots(true);
    setSelectedSlot('');
    api.getAvailableSlots(professional.id, appointmentDate)
      .then((res) => {
        setAvailableSlots(res.slots);
        if (res.slots.length > 0) {
          setSelectedSlot(res.slots[0]);
        }
      })
      .catch((err) => {
        console.warn('Failed to fetch slots:', err);
        setAvailableSlots([]);
      })
      .finally(() => setLoadingSlots(false));
  }, [isOpen, professional.id, appointmentDate]);

  if (!isOpen) return null;

  const services = professional.services || [];
  const currentService = selectedService || services[0];

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in or create an account to book an appointment.');
      return;
    }

    if (!selectedSlot) {
      setError('Please select an available time slot.');
      return;
    }

    if (!currentService) {
      setError('Please select a service.');
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      await api.bookAppointment({
        professionalId: professional.id,
        serviceId: currentService.id,
        appointmentDate,
        startTime: selectedSlot,
        consultationType,
        clientNotes,
        clientPhone,
      });

      onSuccess();
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Failed to complete booking');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem' }}>Schedule Appointment</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              with {professional.firstName ? `${professional.firstName} ${professional.lastName}` : professional.title}
            </p>
          </div>
          <button onClick={onClose} style={{ color: 'var(--text-muted)' }}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div
            style={{
              padding: '12px',
              backgroundColor: 'var(--accent-rose-light)',
              color: 'var(--accent-rose)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '0.875rem',
            }}
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <form onSubmit={handleBooking}>
          {/* Select Service */}
          <div className="form-group">
            <label className="form-label">Consultation Service</label>
            <select
              className="form-select"
              value={currentService?.id}
              onChange={(e) => {
                const s = services.find((srv) => srv.id === e.target.value);
                if (s) {
                  setSelectedService(s);
                  if (s.consultationType !== 'HYBRID') {
                    setConsultationType(s.consultationType);
                  }
                }
              }}
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.durationMinutes} min - {s.price} {s.currency})
                </option>
              ))}
            </select>
          </div>

          {/* Consultation Type Selector */}
          <div className="form-group">
            <label className="form-label">Consultation Mode</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                className={`card ${consultationType === 'IN_PERSON' ? 'card-hover' : ''}`}
                style={{
                  padding: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  justifyContent: 'center',
                  borderColor: consultationType === 'IN_PERSON' ? 'var(--primary)' : 'var(--bg-border)',
                  backgroundColor: consultationType === 'IN_PERSON' ? 'var(--primary-light)' : '#fff',
                }}
                onClick={() => setConsultationType('IN_PERSON')}
              >
                <MapPin size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>In-Person</span>
              </button>

              <button
                type="button"
                className={`card ${consultationType === 'VIDEO' ? 'card-hover' : ''}`}
                style={{
                  padding: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  justifyContent: 'center',
                  borderColor: consultationType === 'VIDEO' ? 'var(--primary)' : 'var(--bg-border)',
                  backgroundColor: consultationType === 'VIDEO' ? 'var(--primary-light)' : '#fff',
                }}
                onClick={() => setConsultationType('VIDEO')}
              >
                <Video size={16} style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Telehealth Video</span>
              </button>
            </div>
          </div>

          {/* Date Picker */}
          <div className="form-group">
            <label className="form-label">Appointment Date</label>
            <input
              type="date"
              required
              className="form-input"
              value={appointmentDate}
              min={new Date().toISOString().split('T')[0]}
              onChange={(e) => setAppointmentDate(e.target.value)}
            />
          </div>

          {/* Time Slots */}
          <div className="form-group">
            <label className="form-label">Available Time Slot</label>
            {loadingSlots ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Calculating doctor availability...</p>
            ) : availableSlots.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: 'var(--accent-rose)' }}>
                No available time slots on this date. Please choose another date.
              </p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', maxHeight: '140px', overflowY: 'auto' }}>
                {availableSlots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    className={`btn btn-sm ${selectedSlot === slot ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => setSelectedSlot(slot)}
                    style={{ fontSize: '0.85rem' }}
                  >
                    <Clock size={12} />
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">Medical or Wellness Objective / Notes</label>
            <textarea
              className="form-textarea"
              value={clientNotes}
              onChange={(e) => setClientNotes(e.target.value)}
              placeholder="Describe symptoms, concerns, or goals for this session..."
            />
          </div>

          {/* Phone verification */}
          <div className="form-group">
            <label className="form-label">Contact Phone for Appointment Reminders</label>
            <input
              type="tel"
              className="form-input"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              placeholder="+33 6 12 34 56 78"
            />
          </div>

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              style={{ flex: 1 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !selectedSlot}
              style={{ flex: 2 }}
            >
              {submitting ? 'Confirming...' : 'Confirm Appointment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
