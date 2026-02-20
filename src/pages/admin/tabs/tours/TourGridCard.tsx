import { Pencil, Trash2, Star, Eye, EyeOff, Clock, Users, MapPin, Copy, Globe } from 'lucide-react';
import type { Tour } from '../../../../types';

interface TourGridCardProps {
  tour: Tour;
  isHovered: boolean;
  onHover: (id: string | null) => void;
  onEdit: (tour: Tour) => void;
  onDuplicate: (tour: Tour) => void;
  onDelete: (id: string) => void;
  onToggleActive: (tour: Tour) => void;
  onToggleFeatured: (tour: Tour) => void;
  language: string;
  formatPrice: (price: number) => string;
  t: (en: string, ar: string, fr?: string) => string;
}

export default function TourGridCard({
  tour,
  isHovered,
  onHover,
  onEdit,
  onDuplicate,
  onDelete,
  onToggleActive,
  onToggleFeatured,
  language,
  formatPrice,
  t,
}: TourGridCardProps) {
  const cityName = tour.city?.name_en || '';

  return (
    <div
      onMouseEnter={() => onHover(tour.id)}
      onMouseLeave={() => onHover(null)}
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E5E7EB',
        borderRadius: 16,
        overflow: 'hidden',
        transition: 'box-shadow 0.2s, transform 0.2s',
        boxShadow: isHovered ? '0 8px 30px rgba(0,0,0,0.08)' : '0 1px 3px rgba(0,0,0,0.04)',
        transform: isHovered ? 'translateY(-2px)' : 'none',
        position: 'relative',
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: 180, overflow: 'hidden' }}>
        {tour.image ? (
          <img
            src={tour.image}
            alt={tour.title_en}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transition: 'transform 0.3s',
              transform: isHovered ? 'scale(1.05)' : 'scale(1)',
            }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              backgroundColor: '#F3F4F6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Globe size={32} style={{ color: '#D1D5DB' }} />
          </div>
        )}

        {/* Overlay gradient */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)',
            pointerEvents: 'none',
          }}
        />

        {/* Price badge */}
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            left: 12,
            backgroundColor: '#FFFFFF',
            borderRadius: 8,
            padding: '4px 10px',
            fontSize: 15,
            fontWeight: 700,
            color: '#FF5533',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
          }}
        >
          {formatPrice(tour.price ?? 0)}
        </div>

        {/* Top badges */}
        <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
          {tour.is_combo && (
            <span
              style={{
                backgroundColor: '#7C3AED',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: 6,
              }}
            >
              {t('COMBO', 'باقة', 'COMBO')}
            </span>
          )}
          {tour.badge && (
            <span
              style={{
                backgroundColor: '#FF5533',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: 6,
              }}
            >
              {tour.badge}
            </span>
          )}
          {tour.featured && (
            <span
              style={{
                backgroundColor: '#F59E0B',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 600,
                padding: '3px 8px',
                borderRadius: 6,
                display: 'flex',
                alignItems: 'center',
                gap: 3,
              }}
            >
              <Star size={10} fill="#FFFFFF" />
              {t('Featured', 'مميز', 'En vedette')}
            </span>
          )}
        </div>

        {/* Status dot */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 12,
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: tour.active ? '#10B981' : '#9CA3AF',
            border: '2px solid #FFFFFF',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          }}
          title={tour.active ? t('Active', 'نشط', 'Actif') : t('Inactive', 'غير نشط', 'Inactif')}
        />

        {/* Hover actions */}
        {isHovered && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              width: 44,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              background: 'linear-gradient(to left, rgba(0,0,0,0.3) 0%, transparent 100%)',
              paddingRight: 4,
            }}
          >
            <button
              onClick={() => onEdit(tour)}
              title={t('Edit', 'تعديل', 'Modifier')}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: 'none',
                backgroundColor: 'rgba(255,255,255,0.9)',
                color: '#374151',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => onDuplicate(tour)}
              title={t('Duplicate', 'تكرار', 'Dupliquer')}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: 'none',
                backgroundColor: 'rgba(255,255,255,0.9)',
                color: '#374151',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Copy size={14} />
            </button>
            <button
              onClick={() => onDelete(tour.id)}
              title={t('Delete', 'حذف', 'Supprimer')}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                border: 'none',
                backgroundColor: 'rgba(255,255,255,0.9)',
                color: '#EF4444',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div style={{ padding: '14px 16px 16px' }}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: '#111827', margin: 0, marginBottom: 2 }}>
          {language === 'ar' ? tour.title_ar || tour.title_en : tour.title_en}
        </h3>
        <p
          style={{
            fontSize: 13,
            color: '#6B7280',
            margin: 0,
            marginBottom: 12,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            lineHeight: '1.4',
          }}
        >
          {language === 'ar' ? tour.description_ar || tour.description_en : tour.description_en}
        </p>

        {/* Info row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          {cityName && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
              <MapPin size={13} style={{ color: '#FF5533' }} />
              {cityName}
            </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
            <Clock size={13} style={{ color: '#6366F1' }} />
            {tour.duration} {tour.duration_unit}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6B7280' }}>
            <Users size={13} style={{ color: '#10B981' }} />
            {t('Max', 'الحد', 'Max')} {tour.max_capacity}
          </span>
        </div>

        {/* Bottom actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid #F3F4F6',
            paddingTop: 12,
          }}
        >
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              onClick={() => onToggleActive(tour)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 6,
                border: 'none',
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                backgroundColor: tour.active ? '#ECFDF5' : '#F3F4F6',
                color: tour.active ? '#047857' : '#6B7280',
                transition: 'all 0.15s',
              }}
            >
              {tour.active ? <Eye size={12} /> : <EyeOff size={12} />}
              {tour.active ? t('Active', 'نشط', 'Actif') : t('Inactive', 'غير نشط', 'Inactif')}
            </button>
            <button
              onClick={() => onToggleFeatured(tour)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 6,
                border: 'none',
                fontSize: 12,
                fontWeight: 500,
                cursor: 'pointer',
                backgroundColor: tour.featured ? '#FFFBEB' : '#F3F4F6',
                color: tour.featured ? '#D97706' : '#6B7280',
                transition: 'all 0.15s',
              }}
            >
              <Star size={12} fill={tour.featured ? '#F59E0B' : 'none'} style={{ color: tour.featured ? '#F59E0B' : '#6B7280' }} />
            </button>
          </div>
          <button
            onClick={() => onEdit(tour)}
            style={{
              fontSize: 12,
              fontWeight: 600,
              color: '#FF5533',
              border: 'none',
              backgroundColor: 'transparent',
              cursor: 'pointer',
              padding: '4px 8px',
              borderRadius: 6,
              transition: 'background-color 0.15s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = '#FFF5F3'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = 'transparent'; }}
          >
            {t('Edit', 'تعديل', 'Modifier')} →
          </button>
        </div>
      </div>
    </div>
  );
}
