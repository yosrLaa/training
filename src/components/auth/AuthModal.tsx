import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext.js';
import type { ProfessionalCategory } from '../../types/index.js';
import { X, Building2, User, Stethoscope, AlertCircle } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  categories: ProfessionalCategory[];
  onClose: () => void;
  onSuccess: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  categories,
  onClose,
  onSuccess,
}) => {
  const { login, registerClient, registerProfessional, registerClinic } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [roleType, setRoleType] = useState<'CLIENT' | 'PROFESSIONAL' | 'CLINIC'>('CLIENT');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Common fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  // Professional specific
  const [title, setTitle] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [biography, setBiography] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['dermatology']);
  const [specialties, setSpecialties] = useState('');
  const [city, setCity] = useState('Paris');
  const [country, setCountry] = useState('France');

  // Clinic specific
  const [clinicName, setClinicName] = useState('');
  const [clinicDescription, setClinicDescription] = useState('');
  const [clinicAddress, setClinicAddress] = useState('');
  const [postalCode, setPostalCode] = useState('75008');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        if (roleType === 'CLIENT') {
          await registerClient({
            email,
            password,
            firstName,
            lastName,
            phoneNumber,
          });
        } else if (roleType === 'PROFESSIONAL') {
          await registerProfessional({
            email,
            password,
            firstName,
            lastName,
            phoneNumber,
            title,
            licenseNumber,
            experienceYears: Number(experienceYears),
            biography,
            categories: selectedCategories,
            specialties: specialties.split(',').map((s) => s.trim()).filter(Boolean),
            city,
            country,
          });
        } else {
          await registerClinic({
            email,
            password,
            firstName,
            lastName,
            clinicName,
            description: clinicDescription,
            phoneNumber,
            address: clinicAddress,
            city,
            postalCode,
            country,
            specialties: specialties.split(',').map((s) => s.trim()).filter(Boolean),
          });
        }
      }
      onSuccess();
      onClose();
    } catch (err) {
      setError((err as Error).message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleCategory = (catSlug: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catSlug) ? prev.filter((c) => c !== catSlug) : [...prev, catSlug]
    );
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '1.4rem' }}>
            {mode === 'login' ? 'Welcome Back' : 'Create an Account'}
          </h2>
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

        {/* Tab switch between Login and Register */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--bg-border)', marginBottom: '20px' }}>
          <button
            type="button"
            className="btn"
            style={{
              flex: 1,
              borderBottom: mode === 'login' ? '2px solid var(--primary)' : '2px solid transparent',
              borderRadius: 0,
              color: mode === 'login' ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: 600,
            }}
            onClick={() => {
              setMode('login');
              setError(null);
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className="btn"
            style={{
              flex: 1,
              borderBottom: mode === 'register' ? '2px solid var(--primary)' : '2px solid transparent',
              borderRadius: 0,
              color: mode === 'register' ? 'var(--primary)' : 'var(--text-muted)',
              fontWeight: 600,
            }}
            onClick={() => {
              setMode('register');
              setError(null);
            }}
          >
            Register
          </button>
        </div>

        {/* Role Type Selector if Register */}
        {mode === 'register' && (
          <div style={{ marginBottom: '20px' }}>
            <label className="form-label">I want to register as:</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              <button
                type="button"
                className={`card ${roleType === 'CLIENT' ? 'card-hover' : ''}`}
                style={{
                  padding: '12px 8px',
                  textAlign: 'center',
                  borderColor: roleType === 'CLIENT' ? 'var(--primary)' : 'var(--bg-border)',
                  backgroundColor: roleType === 'CLIENT' ? 'var(--primary-light)' : '#fff',
                }}
                onClick={() => setRoleType('CLIENT')}
              >
                <User size={20} style={{ margin: '0 auto 6px', color: 'var(--primary)' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Client / Patient</div>
              </button>

              <button
                type="button"
                className={`card ${roleType === 'PROFESSIONAL' ? 'card-hover' : ''}`}
                style={{
                  padding: '12px 8px',
                  textAlign: 'center',
                  borderColor: roleType === 'PROFESSIONAL' ? 'var(--primary)' : 'var(--bg-border)',
                  backgroundColor: roleType === 'PROFESSIONAL' ? 'var(--primary-light)' : '#fff',
                }}
                onClick={() => setRoleType('PROFESSIONAL')}
              >
                <Stethoscope size={20} style={{ margin: '0 auto 6px', color: 'var(--primary)' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Professional</div>
              </button>

              <button
                type="button"
                className={`card ${roleType === 'CLINIC' ? 'card-hover' : ''}`}
                style={{
                  padding: '12px 8px',
                  textAlign: 'center',
                  borderColor: roleType === 'CLINIC' ? 'var(--primary)' : 'var(--bg-border)',
                  backgroundColor: roleType === 'CLINIC' ? 'var(--primary-light)' : '#fff',
                }}
                onClick={() => setRoleType('CLINIC')}
              >
                <Building2 size={20} style={{ margin: '0 auto 6px', color: 'var(--primary)' }} />
                <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>Clinic</div>
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* First & Last Name if Register */}
          {mode === 'register' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Marie"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Curie"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              required
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
            />
          </div>

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              required
              minLength={6}
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>

          {/* Phone if register */}
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Phone Number (Optional)</label>
              <input
                type="tel"
                className="form-input"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+33 6 12 34 56 78"
              />
            </div>
          )}

          {/* Professional Extra Fields */}
          {mode === 'register' && roleType === 'PROFESSIONAL' && (
            <>
              <div className="form-group">
                <label className="form-label">Professional Title</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Board-Certified Dermatologist"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">License / Registration Number</label>
                  <input
                    type="text"
                    className="form-input"
                    value={licenseNumber}
                    onChange={(e) => setLicenseNumber(e.target.value)}
                    placeholder="e.g. FR-MED-123456"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience (Years)</label>
                  <input
                    type="number"
                    min={0}
                    className="form-input"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Categories (Select at least one)</label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {categories.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      className={`badge ${selectedCategories.includes(c.slug) ? 'badge-blue' : 'badge-neutral'}`}
                      style={{ padding: '6px 12px', cursor: 'pointer' }}
                      onClick={() => toggleCategory(c.slug)}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Specialties (comma-separated)</label>
                <input
                  type="text"
                  className="form-input"
                  value={specialties}
                  onChange={(e) => setSpecialties(e.target.value)}
                  placeholder="e.g. Acne, Rosacea, Laser, Gut Health"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Biography & Clinical Philosophy</label>
                <textarea
                  required
                  className="form-textarea"
                  value={biography}
                  onChange={(e) => setBiography(e.target.value)}
                  placeholder="Tell clients about your background, expertise, and approach..."
                />
              </div>
            </>
          )}

          {/* Clinic Extra Fields */}
          {mode === 'register' && roleType === 'CLINIC' && (
            <>
              <div className="form-group">
                <label className="form-label">Clinic / Practice Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  placeholder="e.g. Lumina Aesthetic Dermatology Clinic"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Clinic Address</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={clinicAddress}
                  onChange={(e) => setClinicAddress(e.target.value)}
                  placeholder="e.g. 24 Avenue Montaigne"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                <div className="form-group">
                  <label className="form-label">City</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Postal Code</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Country</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Clinic Description</label>
                <textarea
                  required
                  className="form-textarea"
                  value={clinicDescription}
                  onChange={(e) => setClinicDescription(e.target.value)}
                  placeholder="Describe your clinic, facilities, and care standards..."
                />
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
            style={{ width: '100%', marginTop: '10px' }}
          >
            {isSubmitting ? 'Processing...' : mode === 'login' ? 'Sign In to Account' : 'Complete Registration'}
          </button>
        </form>
      </div>
    </div>
  );
};
