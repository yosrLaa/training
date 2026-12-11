import React from 'react';
import { Search, MapPin, Sparkles, CheckCircle2 } from 'lucide-react';

interface HeroProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  cityFilter: string;
  setCityFilter: (c: string) => void;
  onSearch: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  searchQuery,
  setSearchQuery,
  cityFilter,
  setCityFilter,
  onSearch,
}) => {
  return (
    <section style={{ padding: '64px 0 40px', textAlign: 'center', position: 'relative' }}>
      <div className="container" style={{ maxWidth: '840px' }}>
        <div
          className="badge badge-blue"
          style={{ marginBottom: '16px', padding: '6px 14px', fontSize: '0.825rem' }}
        >
          <Sparkles size={14} />
          <span>Accredited Healthcare & Wellness Ecosystem</span>
        </div>

        <h1 style={{ fontSize: '2.8rem', lineHeight: 1.15, marginBottom: '20px' }}>
          Connect with Verified Dermatologists, Nutritionists & Coaches
        </h1>

        <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '32px', lineHeight: 1.6 }}>
          Book certified clinical consultations and holistic coaching sessions online or in-person. Discover tailored care from independent specialists and multidisciplinary clinics.
        </p>

        {/* Search Bar Bar */}
        <div
          className="card"
          style={{
            padding: '8px',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            backgroundColor: '#ffffff',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 2, minWidth: '220px', padding: '0 12px' }}>
            <Search size={20} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Specialty, condition (e.g. Acne, Gut Health, Rosacea)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '0.95rem',
                fontFamily: 'inherit',
                color: 'var(--text-main)',
              }}
            />
          </div>

          <div style={{ height: '32px', width: '1px', backgroundColor: 'var(--bg-border)' }} />

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '150px', padding: '0 12px' }}>
            <MapPin size={20} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="City (e.g. Paris, Lyon)"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              style={{
                width: '100%',
                border: 'none',
                outline: 'none',
                fontSize: '0.95rem',
                fontFamily: 'inherit',
                color: 'var(--text-main)',
              }}
            />
          </div>

          <button
            className="btn btn-primary btn-lg"
            onClick={onSearch}
            style={{ borderRadius: 'var(--radius-lg)' }}
          >
            Find Care
          </button>
        </div>

        {/* Feature Pills */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '24px',
            marginTop: '28px',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} />
            Board-Verified Credentials
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} />
            Real-Time Slot Booking
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} style={{ color: 'var(--accent-emerald)' }} />
            Secure Telehealth & In-Clinic
          </span>
        </div>
      </div>
    </section>
  );
};
