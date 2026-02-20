import {
  Clock,
  Users,
  MapPin,
  Star,
  Check,
} from 'lucide-react';
import { BookingTourGallery } from './BookingTourGallery';
import type { BookingSidebarProps } from './types';

export function BookingSidebar({
  tour,
  title,
  cityName,
  adults,
  children,
  discount,
  totalPrice,
  language,
  t,
  formatPrice,
}: BookingSidebarProps) {
  return (
    <div className="block">
      <div className="sticky top-6 space-y-4">
        {/* Tour gallery */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <BookingTourGallery tour={tour} language={language} />
          <h3 className="font-bold text-gray-900 mt-4 text-lg">{title}</h3>
          {cityName && (
            <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5" />
              {cityName}
            </p>
          )}
          <div className="flex items-center gap-3 mt-3 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {tour.duration} {tour.duration_unit}
            </span>
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" />
              {t('Max', 'الحد الأقصى', 'Max')} {tour.max_capacity}
            </span>
          </div>
          {tour.rating && (
            <div className="flex items-center gap-1 mt-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-4 h-4 ${
                    i < Math.round(tour.rating || 0)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-200'
                  }`}
                />
              ))}
              <span className="text-sm text-gray-500 ml-1">{tour.rating}</span>
            </div>
          )}
        </div>

        {/* Price summary sidebar */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h4 className="font-bold text-gray-900 mb-3">
            {t('Price Summary', 'ملخص السعر', 'Résumé du prix')}
          </h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>
                {adults} {t('adult(s)', 'بالغ(ون)', 'adulte(s)')} x {formatPrice(tour.price)}
              </span>
              <span>{formatPrice(adults * tour.price)}</span>
            </div>
            {children > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>
                  {children} {t('child(ren)', 'طفل(أطفال)', 'enfant(s)')} x {formatPrice(tour.price * 0.5)}
                </span>
                <span>{formatPrice(children * tour.price * 0.5)}</span>
              </div>
            )}
            {discount > 0 && (
              <div className="flex justify-between text-green-600 font-medium">
                <span>{t('Discount', 'الخصم', 'Réduction')}</span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="border-t border-gray-100 pt-2 flex justify-between font-bold text-gray-900">
              <span>{t('Total', 'الإجمالي', 'Total')}</span>
              <span className="text-[#FF5533] text-lg">{formatPrice(totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Includes preview */}
        {tour.includes && tour.includes.length > 0 && (
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h4 className="font-bold text-gray-900 mb-3">
              {t("What's Included", 'ما هو مشمول', 'Ce qui est inclus')}
            </h4>
            <ul className="space-y-2">
              {tour.includes.slice(0, 5).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                  <Check className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
