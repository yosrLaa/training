import React, { useState } from 'react';
import type { ProfessionalProfile, ProfileCustomization } from '../../types/index.js';
import { api } from '../../services/api.js';
import { PublicProfileView } from '../public/PublicProfileView.js';
import {
  Eye,
  CheckCircle,
  Layout,
  Sparkles,
  ArrowLeft,
  Sliders
} from 'lucide-react';

interface ProfileCustomizerProps {
  initialProfile: ProfessionalProfile;
  onSaved: (updated: ProfessionalProfile) => void;
  onClose: () => void;
}

export const ProfileCustomizer: React.FC<ProfileCustomizerProps> = ({
  initialProfile,
  onSaved,
  onClose,
}) => {
  const [customization, setCustomization] = useState<ProfileCustomization>(initialProfile.customization);
  const [previewMode, setPreviewMode] = useState<'editor' | 'live-split' | 'full-preview'>('editor');
  const [isSaving, setIsSaving] = useState(false);
  const [successBanner, setSuccessBanner] = useState(false);

  const themePresets = [
    {
      id: 'clinical-clean',
      name: 'Clinical Clean (Dermatology & Medical)',
      brandColor: '#0284c7',
      accentColor: '#0f172a',
      fontFamily: 'Plus Jakarta Sans',
      layout: 'standard',
      badge: 'Board-Certified Care',
    },
    {
      id: 'warm-vitality',
      name: 'Warm Vitality (Nutrition & Dietetics)',
      brandColor: '#059669',
      accentColor: '#064e3b',
      fontFamily: 'Inter',
      layout: 'featured-services',
      badge: 'Evidence-Based Nutrition',
    },
    {
      id: 'zen-wellness',
      name: 'Zen Serenity (Lifestyle & Coaching)',
      brandColor: '#b45309',
      accentColor: '#451a03',
      fontFamily: 'Playfair Display',
      layout: 'standard',
      badge: 'Holistic Longevity',
    },
    {
      id: 'modern-slate',
      name: 'Modern Slate (Specialized Clinics)',
      brandColor: '#0f766e',
      accentColor: '#134e4a',
      fontFamily: 'Cabinet Grotesk',
      layout: 'clinic-showcase',
      badge: 'Accredited Center',
    },
  ];

  const handleApplyPreset = (preset: typeof themePresets[0]) => {
    setCustomization({
      ...customization,
      brandColor: preset.brandColor,
      accentColor: preset.accentColor,
      fontFamily: preset.fontFamily as any,
      themePreset: preset.id as any,
      layout: preset.layout as any,
      highlightBadge: preset.badge,
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = await api.updateCustomization(customization);
      onSaved(updated);
      setSuccessBanner(true);
      setTimeout(() => setSuccessBanner(false), 3000);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const previewProfile: ProfessionalProfile = {
    ...initialProfile,
    customization,
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#ffffff',
          padding: '16px 24px',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--bg-border)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <ArrowLeft size={16} />
            Back to Dashboard
          </button>
          <h2 style={{ fontSize: '1.25rem' }}>Public Page Customization Studio</h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Preview Modes */}
          <div style={{ display: 'flex', backgroundColor: '#f1f5f9', borderRadius: 'var(--radius-sm)', padding: '3px' }}>
            <button
              className={`btn btn-sm ${previewMode === 'editor' ? 'btn-primary' : ''}`}
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
              onClick={() => setPreviewMode('editor')}
            >
              <Sliders size={14} />
              Editor
            </button>
            <button
              className={`btn btn-sm ${previewMode === 'live-split' ? 'btn-primary' : ''}`}
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
              onClick={() => setPreviewMode('live-split')}
            >
              <Layout size={14} />
              Split View
            </button>
            <button
              className={`btn btn-sm ${previewMode === 'full-preview' ? 'btn-primary' : ''}`}
              style={{ padding: '4px 10px', fontSize: '0.8rem' }}
              onClick={() => setPreviewMode('full-preview')}
            >
              <Eye size={14} />
              Full Preview
            </button>
          </div>

          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? 'Saving Changes...' : 'Publish Customization'}
          </button>
        </div>
      </div>

      {successBanner && (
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
          Customizations saved! Your public page now reflects your updated theme.
        </div>
      )}

      {/* Content depending on view mode */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: previewMode === 'editor' ? '1fr' : previewMode === 'live-split' ? '1fr 1fr' : '1fr',
          gap: '24px',
          flex: 1,
        }}
      >
        {/* Editor Column */}
        {previewMode !== 'full-preview' && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {/* Predefined Themes */}
            <div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={16} style={{ color: 'var(--primary)' }} />
                Predefined Professional Themes
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '14px' }}>
                Instant harmonious color palettes, typography, and badges crafted for medical, nutrition, and wellness practices.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                {themePresets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`card card-hover`}
                    style={{
                      padding: '12px',
                      textAlign: 'left',
                      borderColor: customization.themePreset === preset.id ? preset.brandColor : 'var(--bg-border)',
                      backgroundColor: customization.themePreset === preset.id ? `${preset.brandColor}10` : '#fff',
                    }}
                    onClick={() => handleApplyPreset(preset)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <span
                        style={{
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          backgroundColor: preset.brandColor,
                          display: 'inline-block',
                        }}
                      />
                      <strong style={{ fontSize: '0.85rem' }}>{preset.name}</strong>
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Font: {preset.fontFamily} &bull; {preset.badge}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Colors & Typography Customizer */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="form-label">Primary Brand Color</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="color"
                    value={customization.brandColor}
                    onChange={(e) => setCustomization({ ...customization, brandColor: e.target.value })}
                    style={{ width: '42px', height: '38px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', border: 'none' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    value={customization.brandColor}
                    onChange={(e) => setCustomization({ ...customization, brandColor: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Typography Style</label>
                <select
                  className="form-select"
                  value={customization.fontFamily}
                  onChange={(e) => setCustomization({ ...customization, fontFamily: e.target.value as any })}
                >
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans (Modern Medical)</option>
                  <option value="Inter">Inter (Clean & Functional)</option>
                  <option value="Playfair Display">Playfair Display (Elegant Serenity)</option>
                  <option value="Cabinet Grotesk">Cabinet Grotesk (Architectural & Clinic)</option>
                </select>
              </div>
            </div>

            {/* Headline & Badge */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '16px' }}>
              <div>
                <label className="form-label">Profile Headline</label>
                <input
                  type="text"
                  className="form-input"
                  value={customization.headline}
                  onChange={(e) => setCustomization({ ...customization, headline: e.target.value })}
                  placeholder="e.g. Advanced Dermatological Care & Skin Wellness"
                />
              </div>

              <div>
                <label className="form-label">Highlight Badge</label>
                <input
                  type="text"
                  className="form-input"
                  value={customization.highlightBadge || ''}
                  onChange={(e) => setCustomization({ ...customization, highlightBadge: e.target.value })}
                  placeholder="e.g. Board-Certified Specialist"
                />
              </div>
            </div>

            {/* Cover Image URL */}
            <div>
              <label className="form-label">Cover Banner Image URL</label>
              <input
                type="url"
                className="form-input"
                value={customization.coverImageUrl || ''}
                onChange={(e) => setCustomization({ ...customization, coverImageUrl: e.target.value })}
                placeholder="https://images.unsplash.com/photo-..."
              />
              <span style={{ fontSize: '0.75rem', color: 'var(--text-subtle)', marginTop: '4px', display: 'block' }}>
                Leave empty to use a refined gradient matched with your primary brand color.
              </span>
            </div>
          </div>
        )}

        {/* Live Preview Column */}
        {previewMode !== 'editor' && (
          <div
            style={{
              border: '2px solid var(--bg-border)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-md)',
              maxHeight: previewMode === 'live-split' ? '700px' : 'none',
              overflowY: 'auto',
            }}
          >
            <PublicProfileView
              professional={previewProfile}
              onBack={() => {}}
              onBookService={() => alert('Booking action disabled in preview mode')}
              isPreview={true}
            />
          </div>
        )}
      </div>
    </div>
  );
};
