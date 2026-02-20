import { Pencil, Trash2, Star, Eye, EyeOff, Clock, MapPin, Globe } from 'lucide-react';
import type { Tour } from '../../../../types';

interface TourListRowProps {
  tour: Tour;
  onEdit: (tour: Tour) => void;
  onDelete: (id: string) => void;
  formatPrice: (price: number) => string;
  t: (en: string, ar: string, fr?: string) => string;
}

export default function TourListRow({ tour, onEdit, onDelete, formatPrice, t }: TourListRowProps) {
  const cityName = tour.city?.name_en || '';

  return (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: 12,
        padding: 16,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        transition: 'box-shadow 0.15s',
      }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)'; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
    >
      {/* Thumbnail */}
      <div style={{ width: 80, height: 56, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
        {tour.image ? (
          <img src={tour.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Globe size={20} style={{ color: '#D1D5DB' }} />
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {tour.title_en}
          </p>
          {tour.badge && (
            <span style={{ backgroundColor: '#FFF7ED', color: '#C2410C', fontSize: 11, fontWeight: 600, padding: '2px 6px', borderRadius: 4, flexShrink: 0 }}>
              {tour.badge}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
          {cityName && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
              <MapPin size={12} /> {cityName}
            </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, color: '#6B7280' }}>
            <Clock size={12} /> {tour.duration} {tour.duration_unit}
          </span>
        </div>
      </div>

      {/* Price */}
      <p style={{ fontSize: 15, fontWeight: 700, color: '#FF5533', margin: 0, flexShrink: 0 }}>
        {formatPrice(tour.price ?? 0)}
      </p>

      {/* Badges */}
      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '4px 10px',
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            backgroundColor: tour.active ? '#ECFDF5' : '#F3F4F6',
            color: tour.active ? '#047857' : '#6B7280',
          }}
        >
          {tour.active ? <Eye size={12} /> : <EyeOff size={12} />}
          {tour.active ? t('Active', 'نشط', 'Actif') : t('Inactive', 'غير نشط', 'Inactif')}
        </span>
        {tour.featured && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, padding: '4px 8px', borderRadius: 6, fontSize: 12, backgroundColor: '#FFFBEB', color: '#D97706' }}>
            <Star size={12} fill="#F59E0B" style={{ color: '#F59E0B' }} />
          </span>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
        <button
          onClick={() => onEdit(tour)}
          style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#F3F4F6'; (e.currentTarget as HTMLElement).style.color = '#111827'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => onDelete(tour.id)}
          style={{ width: 32, height: 32, borderRadius: 6, border: 'none', backgroundColor: 'transparent', color: '#6B7280', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FEF2F2'; (e.currentTarget as HTMLElement).style.color = '#EF4444'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; (e.currentTarget as HTMLElement).style.color = '#6B7280'; }}
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
