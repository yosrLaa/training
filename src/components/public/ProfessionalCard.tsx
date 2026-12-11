import React from 'react';
import type { ProfessionalProfile } from '../../types/index.js';
import { Star, MapPin, ShieldCheck, Calendar } from 'lucide-react';

interface ProfessionalCardProps {
  professional: ProfessionalProfile;
  onSelect: (prof: ProfessionalProfile) => void;
  onBookNow: (prof: ProfessionalProfile) => void;
}

export const ProfessionalCard: React.FC<ProfessionalCardProps> = ({
  professional,
  onSelect,
  onBookNow,
}) => {
  const lowestPrice = professional.services && professional.services.length > 0
    ? Math.min(...professional.services.map((s) => s.price))
    : null;

  return (
    <div className="card card-hover" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Top Banner / Avatar Header */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '16px' }}>
        {professional.avatarUrl ? (
          <img
            src={professional.avatarUrl}
            alt={professional.firstName}
            style={{
              width: '68px',
              height: '68px',
              borderRadius: 'var(--radius-lg)',
              objectFit: 'cover',
              border: '2px solid #ffffff',
              boxShadow: 'var(--shadow-sm)',
            }}
          />
        ) : (
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: professional.customization.brandColor || 'var(--primary)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.5rem',
              fontWeight: 700,
            }}
          >
            {professional.firstName?.[0] || 'D'}
          </div>
        )}

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              {professional.firstName ? `${professional.firstName} ${professional.lastName}` : professional.title}
            </h3>
            {professional.verificationStatus === 'VERIFIED' && (
              <span title="Verified Professional" style={{ color: 'var(--primary)', display: 'inline-flex' }}>
                <ShieldCheck size={18} />
              </span>
            )}
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', fontWeight: 500, marginBottom: '6px' }}>
            {professional.title}
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: 'var(--text-subtle)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <MapPin size={13} />
              {professional.city}, {professional.country}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#b45309', fontWeight: 600 }}>
              <Star size={13} fill="#f59e0b" color="#f59e0b" />
              {professional.rating.toFixed(1)} ({professional.reviewCount})
            </span>
          </div>
        </div>
      </div>

      {/* Specialties Tags */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {professional.specialties.slice(0, 3).map((spec, i) => (
          <span key={i} className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
            {spec}
          </span>
        ))}
        {professional.specialties.length > 3 && (
          <span className="badge badge-neutral" style={{ fontSize: '0.75rem' }}>
            +{professional.specialties.length - 3} more
          </span>
        )}
      </div>

      {/* Bio excerpt */}
      <p
        style={{
          fontSize: '0.875rem',
          color: 'var(--text-muted)',
          marginBottom: '20px',
          lineHeight: 1.5,
          flex: 1,
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {professional.biography}
      </p>

      {/* Card Footer: Price & Actions */}
      <div
        style={{
          borderTop: '1px solid var(--bg-border-light)',
          paddingTop: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Consultation from</span>
          <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
            {lowestPrice ? `${lowestPrice} €` : 'Contact for fees'}
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onSelect(professional)}
          >
            View Profile
          </button>
          <button
            className="btn btn-primary btn-sm"
            style={{
              backgroundColor: professional.customization.brandColor || 'var(--primary)',
              borderColor: professional.customization.brandColor || 'var(--primary)',
            }}
            onClick={() => onBookNow(professional)}
          >
            <Calendar size={14} />
            Book
          </button>
        </div>
      </div>
    </div>
  );
};
