import React from 'react';
import { Star } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { useSettings } from '../contexts/SettingsContext';

interface AttractionCardProps {
  image: string;
  title: string;
  rating: number;
  reviews: number;
  price: string;
  badge?: string;
}

export const AttractionCard = React.memo(function AttractionCard({
  image,
  title,
  rating,
  reviews,
  price,
  badge,
}: AttractionCardProps) {
  const { t } = useSettings();
  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.currentTarget.click(); } }}
      className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
    >
      <div className="relative h-48 overflow-hidden">
        <ImageWithFallback
          src={image}
          alt={title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {badge && (
          <div className="absolute top-3 start-3 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded">
            {badge}
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-[#FF5533] transition-colors">
          {title}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-semibold text-gray-900">{rating}</span>
          </div>
          <span className="text-sm text-gray-500">({reviews.toLocaleString()})</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-sm text-gray-600">{t('from', 'من', 'à partir de')}</span>
          <span className="text-lg font-bold text-gray-900">{price}</span>
        </div>
      </div>
    </div>
  );
});
