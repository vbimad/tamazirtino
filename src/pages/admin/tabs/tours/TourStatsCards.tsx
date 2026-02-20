import { Globe, Eye, Star, EyeOff } from 'lucide-react';

interface TourStatsCardsProps {
  stats: {
    total: number;
    active: number;
    featured: number;
    inactive: number;
  };
  t: (en: string, ar: string, fr?: string) => string;
}

export default function TourStatsCards({ stats, t }: TourStatsCardsProps) {
  const items = [
    { label: t('Total Tours', 'إجمالي الجولات', 'Total des excursions'), value: stats.total, icon: Globe, color: '#FF5533' },
    { label: t('Active', 'نشطة', 'Actives'), value: stats.active, icon: Eye, color: '#10B981' },
    { label: t('Featured', 'مميزة', 'En vedette'), value: stats.featured, icon: Star, color: '#F59E0B' },
    { label: t('Inactive', 'غير نشطة', 'Inactives'), value: stats.inactive, icon: EyeOff, color: '#6B7280' },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
      {items.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5E7EB',
              borderRadius: 12,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              transition: 'box-shadow 0.2s',
            }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 12px rgba(0,0,0,0.06)'; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.boxShadow = 'none'; }}
          >
            <div>
              <p style={{ fontSize: 12, fontWeight: 500, color: '#6B7280', margin: 0, marginBottom: 4 }}>{stat.label}</p>
              <p style={{ fontSize: 24, fontWeight: 700, color: '#111827', margin: 0 }}>{stat.value}</p>
            </div>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: stat.color + '14',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon size={20} style={{ color: stat.color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
