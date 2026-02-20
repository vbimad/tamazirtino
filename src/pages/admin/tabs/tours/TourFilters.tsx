import { Search, LayoutGrid, List } from 'lucide-react';
import { inputFocusHandler, inputBlurHandler } from './types';

interface TourFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterStatus: 'all' | 'active' | 'inactive';
  onFilterChange: (status: 'all' | 'active' | 'inactive') => void;
  viewMode: 'grid' | 'list';
  onViewModeChange: (mode: 'grid' | 'list') => void;
  t: (en: string, ar: string, fr?: string) => string;
}

export default function TourFilters({
  searchQuery,
  onSearchChange,
  filterStatus,
  onFilterChange,
  viewMode,
  onViewModeChange,
  t,
}: TourFiltersProps) {
  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: 12,
        padding: '12px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      {/* Search */}
      <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
        <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', pointerEvents: 'none' }} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t('Search tours by name or city...', 'بحث في الجولات بالاسم أو المدينة...', 'Rechercher des excursions par nom ou ville...')}
          style={{
            width: '100%',
            padding: '8px 12px 8px 36px',
            border: '1px solid #E5E7EB',
            borderRadius: 8,
            fontSize: 14,
            color: '#111827',
            backgroundColor: '#F9FAFB',
            outline: 'none',
            transition: 'border-color 0.15s',
          }}
          onFocus={inputFocusHandler}
          onBlur={inputBlurHandler}
        />
      </div>

      {/* Filter buttons */}
      <div style={{ display: 'flex', gap: 4, backgroundColor: '#F3F4F6', borderRadius: 8, padding: 3 }}>
        {(['all', 'active', 'inactive'] as const).map((status) => {
          const isActive = filterStatus === status;
          const label = status === 'all' ? t('All', 'الكل', 'Tous') : status === 'active' ? t('Active', 'نشط', 'Actif') : t('Inactive', 'غير نشط', 'Inactif');
          return (
            <button
              key={status}
              onClick={() => onFilterChange(status)}
              style={{
                padding: '6px 14px',
                borderRadius: 6,
                border: 'none',
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                color: isActive ? '#111827' : '#6B7280',
                boxShadow: isActive ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Separator */}
      <div style={{ width: 1, height: 24, backgroundColor: '#E5E7EB' }} />

      {/* View toggle */}
      <div style={{ display: 'flex', gap: 2 }}>
        <button
          onClick={() => onViewModeChange('grid')}
          style={{
            width: 36,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
            backgroundColor: viewMode === 'grid' ? '#FF5533' : 'transparent',
            color: viewMode === 'grid' ? '#FFFFFF' : '#6B7280',
            transition: 'all 0.15s',
          }}
        >
          <LayoutGrid size={16} />
        </button>
        <button
          onClick={() => onViewModeChange('list')}
          style={{
            width: 36,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 8,
            border: 'none',
            cursor: 'pointer',
            backgroundColor: viewMode === 'list' ? '#FF5533' : 'transparent',
            color: viewMode === 'list' ? '#FFFFFF' : '#6B7280',
            transition: 'all 0.15s',
          }}
        >
          <List size={16} />
        </button>
      </div>
    </div>
  );
}
