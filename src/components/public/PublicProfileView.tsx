import React from 'react';
import type { ProfessionalProfile, Service } from '../../types/index.js';
import {
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  Calendar,
  Video,
  Award,
  Globe,
  Share2,
  ArrowLeft,
  Check
} from 'lucide-react';

interface PublicProfileViewProps {
  professional: ProfessionalProfile;
  onBack: () => void;
  onBookService: (service: Service) => void;
  isPreview?: boolean;
}

export const PublicProfileView: React.FC<PublicProfileViewProps> = ({
  professional,
  onBack,
  onBookService,
  isPreview = false,
}) => {
  const custom = professional.customization;
  const brandColor = custom.brandColor || '#0284c7';
  const fontFamily = custom.fontFamily || 'Plus Jakarta Sans';

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <div
      className="tenant-public-page"
      style={{
        fontFamily: `'${fontFamily}', sans-serif`,
        backgroundColor: '#f8fafc',
        minHeight: '100vh',
        paddingBottom: '80px',
      }}
    >
      {/* Top Banner Navigation / Preview indicator */}
      {isPreview ? (
        <div
          style={{
            backgroundColor: '#0f172a',
            color: '#38bdf8',
            textAlign: 'center',
            padding: '10px',
            fontSize: '0.85rem',
            fontWeight: 600,
          }}
        >
          ⚡ Live Preview Mode: You are viewing how clients see your profile in real-time.
        </div>
      ) : (
        <div className="container" style={{ paddingTop: '20px', paddingBottom: '12px' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={onBack}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
          >
            <ArrowLeft size={16} />
            Back to Directory
          </button>
        </div>
      )}

      {/* Cover Image & Hero Banner */}
      <div style={{ position: 'relative' }}>
        <div
          style={{
            height: '240px',
            background: custom.coverImageUrl
              ? `linear-gradient(rgba(15, 23, 42, 0.4), rgba(15, 23, 42, 0.7)), url(${custom.coverImageUrl}) center/cover no-repeat`
              : `linear-gradient(135deg, ${brandColor} 0%, #0f172a 100%)`,
          }}
        />

        {/* Profile Header Overlap */}
        <div className="container" style={{ marginTop: '-80px', position: 'relative', zIndex: 10 }}>
          <div
            className="card"
            style={{
              display: 'flex',
              gap: '24px',
              alignItems: 'center',
              flexWrap: 'wrap',
              boxShadow: 'var(--shadow-lg)',
              borderTop: `4px solid ${brandColor}`,
            }}
          >
            {professional.avatarUrl ? (
              <img
                src={professional.avatarUrl}
                alt={professional.firstName}
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: 'var(--radius-xl)',
                  objectFit: 'cover',
                  border: '4px solid #ffffff',
                  boxShadow: 'var(--shadow-md)',
                }}
              />
            ) : (
              <div
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: 'var(--radius-xl)',
                  backgroundColor: brandColor,
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '2.5rem',
                  fontWeight: 800,
                  border: '4px solid #ffffff',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                {professional.firstName?.[0] || 'D'}
              </div>
            )}

            <div style={{ flex: 1, minWidth: '260px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800 }}>
                  {professional.firstName ? `${professional.firstName} ${professional.lastName}` : professional.title}
                </h1>
                {professional.verificationStatus === 'VERIFIED' && (
                  <span className="badge badge-blue">
                    <ShieldCheck size={14} />
                    Verified Specialist
                  </span>
                )}
                {custom.highlightBadge && (
                  <span
                    className="badge"
                    style={{ backgroundColor: `${brandColor}18`, color: brandColor, fontWeight: 700 }}
                  >
                    {custom.highlightBadge}
                  </span>
                )}
              </div>

              <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', marginBottom: '8px', fontWeight: 500 }}>
                {custom.headline || professional.title}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '18px', color: 'var(--text-muted)', fontSize: '0.9rem', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <MapPin size={16} style={{ color: brandColor }} />
                  {professional.city}, {professional.country}
                </span>

                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#b45309', fontWeight: 600 }}>
                  <Star size={16} fill="#f59e0b" color="#f59e0b" />
                  {professional.rating.toFixed(2)} ({professional.reviewCount} verified reviews)
                </span>

                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Award size={16} style={{ color: brandColor }} />
                  {professional.experienceYears} Years Practice
                </span>
              </div>
            </div>

            {/* Quick Action Button */}
            <div>
              <a
                href="#services-section"
                className="btn btn-primary btn-lg"
                style={{
                  backgroundColor: brandColor,
                  borderColor: brandColor,
                  boxShadow: `0 4px 15px ${brandColor}40`,
                }}
              >
                <Calendar size={18} />
                Book Consultation
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Profile Grid */}
      <div className="container" style={{ marginTop: '36px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '32px' }}>
          {/* Left Column: About, Qualifications, Services */}
          <div>
            {/* About / Clinical Bio */}
            <div className="card" style={{ marginBottom: '28px' }}>
              <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '4px', height: '18px', backgroundColor: brandColor, borderRadius: '2px' }} />
                About & Approach
              </h2>
              <p style={{ color: '#334155', lineHeight: 1.7, fontSize: '0.975rem', whiteSpace: 'pre-line' }}>
                {professional.biography}
              </p>

              {/* Specialties */}
              <div style={{ marginTop: '20px' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Specialized In:</h4>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {professional.specialties.map((s, i) => (
                    <span
                      key={i}
                      className="badge"
                      style={{
                        backgroundColor: '#f1f5f9',
                        color: '#1e293b',
                        padding: '6px 12px',
                        fontSize: '0.825rem',
                      }}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Qualifications & Degrees */}
            {professional.qualifications && professional.qualifications.length > 0 && (
              <div className="card" style={{ marginBottom: '28px' }}>
                <h2 style={{ fontSize: '1.25rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ width: '4px', height: '18px', backgroundColor: brandColor, borderRadius: '2px' }} />
                  Credentials & Education
                </h2>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {professional.qualifications.map((q, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.925rem', color: '#334155' }}>
                      <div
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: `${brandColor}20`,
                          color: brandColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Check size={12} />
                      </div>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Services & Pricing Section */}
            <div id="services-section" className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '4px', height: '18px', backgroundColor: brandColor, borderRadius: '2px' }} />
                Consultation Services & Rates
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '20px' }}>
                Select a service to choose a date and reserve your appointment slot.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {professional.services && professional.services.length > 0 ? (
                  professional.services.map((service) => (
                    <div
                      key={service.id}
                      style={{
                        padding: '18px',
                        borderRadius: 'var(--radius-md)',
                        border: '1px solid var(--bg-border)',
                        backgroundColor: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '16px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: '240px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{service.title}</h3>
                          <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
                            {service.consultationType === 'VIDEO' ? (
                              <>
                                <Video size={12} /> Video
                              </>
                            ) : service.consultationType === 'IN_PERSON' ? (
                              <>
                                <MapPin size={12} /> In-Clinic
                              </>
                            ) : (
                              'Hybrid / Video & Clinic'
                            )}
                          </span>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '6px' }}>
                          {service.description}
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Clock size={13} />
                            {service.durationMinutes} minutes
                          </span>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', minWidth: '120px' }}>
                        <div style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '8px' }}>
                          {service.price} {service.currency}
                        </div>
                        <button
                          className="btn btn-primary btn-sm"
                          style={{
                            backgroundColor: brandColor,
                            borderColor: brandColor,
                          }}
                          onClick={() => onBookService(service)}
                        >
                          Book Now
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No services currently listed.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Working Hours & Location / Contact */}
          <div>
            {/* Working Hours */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={18} style={{ color: brandColor }} />
                Working Hours
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.875rem' }}>
                {professional.schedule.map((sch) => (
                  <div
                    key={sch.dayOfWeek}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '4px 0',
                      borderBottom: '1px solid var(--bg-border-light)',
                    }}
                  >
                    <span style={{ fontWeight: 500, color: '#334155' }}>{dayNames[sch.dayOfWeek]}</span>
                    <span style={{ color: sch.isOpen ? 'var(--text-main)' : 'var(--text-subtle)' }}>
                      {sch.isOpen ? `${sch.openTime} - ${sch.closeTime}` : 'Closed'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Location & Practice Info */}
            <div className="card" style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={18} style={{ color: brandColor }} />
                Practice Location
              </h3>
              <div style={{ fontSize: '0.9rem', color: '#334155', lineHeight: 1.6, marginBottom: '16px' }}>
                {professional.address && <div>{professional.address}</div>}
                <div>{professional.postalCode} {professional.city}</div>
                <div>{professional.country}</div>
              </div>

              {/* Social Links */}
              <div style={{ display: 'flex', gap: '10px' }}>
                {professional.socialLinks?.website && (
                  <a
                    href={professional.socialLinks.website}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                    title="Website"
                  >
                    <Globe size={14} />
                  </a>
                )}
                {professional.socialLinks?.instagram && (
                  <a
                    href={professional.socialLinks.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                    title="Social Profile"
                  >
                    <Share2 size={14} />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
