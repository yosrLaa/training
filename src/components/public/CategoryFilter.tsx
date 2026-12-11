import React from 'react';
import type { ProfessionalCategory } from '../../types/index.js';
import { Apple, Sparkles, Activity, Building2 } from 'lucide-react';

interface CategoryFilterProps {
  categories: ProfessionalCategory[];
  activeCategory: string | null;
  onSelectCategory: (categorySlug: string | null) => void;
}

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  categories,
  activeCategory,
  onSelectCategory,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Apple':
        return <Apple size={18} />;
      case 'Sparkles':
        return <Sparkles size={18} />;
      case 'Activity':
        return <Activity size={18} />;
      case 'Building2':
        return <Building2 size={18} />;
      default:
        return <Sparkles size={18} />;
    }
  };

  return (
    <div style={{ marginBottom: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        <button
          className={`btn ${activeCategory === null ? 'btn-primary' : 'btn-secondary'}`}
          style={{ borderRadius: 'var(--radius-full)', padding: '8px 16px', fontSize: '0.875rem' }}
          onClick={() => onSelectCategory(null)}
        >
          All Specialties
        </button>

        {categories.map((cat) => {
          const isActive = activeCategory === cat.slug;
          return (
            <button
              key={cat.id}
              className={`btn ${isActive ? 'btn-primary' : 'btn-secondary'}`}
              style={{
                borderRadius: 'var(--radius-full)',
                padding: '8px 16px',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              onClick={() => onSelectCategory(isActive ? null : cat.slug)}
            >
              {getIcon(cat.icon)}
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
