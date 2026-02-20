import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import { getTourAvailability } from '../../lib/supabase';
import type { BookingAvailabilityCalendarProps } from './types';

export function BookingAvailabilityCalendar({
  tourId,
  maxCapacity,
  selectedDate,
  onSelectDate,
  t,
  language,
}: BookingAvailabilityCalendarProps) {
  const today = new Date();
  const [viewMonth, setViewMonth] = useState(today.getMonth() + 1); // 1-indexed
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [availability, setAvailability] = useState<Record<string, number>>({});
  const [loadingAvailability, setLoadingAvailability] = useState(false);

  // Fetch availability when month/year changes
  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingAvailability(true);
      try {
        const data = await getTourAvailability(tourId, viewMonth, viewYear);
        if (!cancelled) setAvailability(data);
      } catch {
        if (!cancelled) setAvailability({});
      } finally {
        if (!cancelled) setLoadingAvailability(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [tourId, viewMonth, viewYear]);

  const daysInMonth = new Date(viewYear, viewMonth, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth - 1, 1).getDay();

  const todayStr = today.toISOString().split('T')[0];

  const goToPrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear(viewYear - 1);
    } else {
      setViewMonth(viewMonth - 1);
    }
  };

  const goToNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear(viewYear + 1);
    } else {
      setViewMonth(viewMonth + 1);
    }
  };

  // Prevent navigating to past months
  const canGoPrev = viewYear > today.getFullYear() || (viewYear === today.getFullYear() && viewMonth > today.getMonth() + 1);

  const monthNames = language === 'ar'
    ? ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
    : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const dayNames = language === 'ar'
    ? ['أحد', 'اثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDateStr = (day: number) =>
    `${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  const getSpots = (dateStr: string) => {
    const remaining = availability[dateStr];
    // If no entry for this date, assume fully available (maxCapacity)
    return remaining !== undefined ? remaining : maxCapacity;
  };

  const getAvailabilityColor = (spots: number) => {
    if (spots === 0) return 'bg-gray-100 text-gray-300 cursor-not-allowed';
    if (spots <= Math.ceil(maxCapacity * 0.2)) return 'bg-red-50 text-red-700 hover:bg-red-100 border-red-200';
    if (spots <= Math.ceil(maxCapacity * 0.5)) return 'bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border-yellow-200';
    return 'bg-green-50 text-green-700 hover:bg-green-100 border-green-200';
  };

  const getIndicatorDot = (spots: number) => {
    if (spots === 0) return 'bg-gray-300';
    if (spots <= Math.ceil(maxCapacity * 0.2)) return 'bg-red-500';
    if (spots <= Math.ceil(maxCapacity * 0.5)) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const selectedSpots = selectedDate ? getSpots(selectedDate) : null;

  return (
    <div className="space-y-4">
      {/* Month navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={goToPrevMonth}
          disabled={!canGoPrev}
          className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-bold text-gray-900">
            {monthNames[viewMonth - 1]} {viewYear}
          </h3>
          {loadingAvailability && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
        </div>
        <button
          onClick={goToNextMonth}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-600" />
        </button>
      </div>

      {/* Day names header */}
      <div className="grid grid-cols-7 gap-1">
        {dayNames.map((d) => (
          <div key={d} className="text-center text-xs font-medium text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar days */}
      <div className="grid grid-cols-7 gap-1">
        {/* Empty cells for days before the 1st */}
        {Array.from({ length: firstDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="h-10" />
        ))}

        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = getDateStr(day);
          const isPast = dateStr < todayStr;
          const isToday = dateStr === todayStr;
          const isSelected = dateStr === selectedDate;
          const spots = getSpots(dateStr);
          const isFull = spots === 0;
          const isDisabled = isPast || isFull;

          return (
            <button
              key={day}
              onClick={() => !isDisabled && onSelectDate(dateStr)}
              disabled={isDisabled}
              className={`h-10 rounded-lg text-sm font-medium relative border transition-all ${
                isSelected
                  ? 'bg-[#FF5533] text-white border-[#FF5533] shadow-md shadow-[#FF5533]/20 ring-2 ring-[#FF5533]/30'
                  : isPast
                  ? 'bg-gray-50 text-gray-300 cursor-not-allowed border-transparent'
                  : isFull
                  ? 'bg-gray-100 text-gray-300 cursor-not-allowed border-transparent line-through'
                  : isToday
                  ? `${getAvailabilityColor(spots)} border-[#FF5533] ring-1 ring-[#FF5533]/30`
                  : `${getAvailabilityColor(spots)} border-transparent`
              }`}
            >
              {day}
              {/* Availability indicator dot */}
              {!isPast && !isSelected && (
                <span className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full ${getIndicatorDot(spots)}`} />
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500 pt-2">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
          {t('Available', 'متاح', 'Disponible')}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
          {t('Few spots', 'أماكن قليلة', 'Quelques places')}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          {t('Almost full', 'شبه ممتلئ', 'Presque complet')}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-gray-300" />
          {t('Full', 'ممتلئ', 'Complet')}
        </span>
      </div>

      {/* Spots remaining for selected date */}
      {selectedDate && selectedSpots !== null && selectedSpots > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className={`text-center py-2 px-4 rounded-xl text-sm font-medium ${
            selectedSpots <= Math.ceil(maxCapacity * 0.2)
              ? 'bg-red-50 text-red-700'
              : selectedSpots <= Math.ceil(maxCapacity * 0.5)
              ? 'bg-yellow-50 text-yellow-700'
              : 'bg-green-50 text-green-700'
          }`}
        >
          {selectedSpots} {t('spots left', 'أماكن متبقية', 'places restantes')}
        </motion.div>
      )}
    </div>
  );
}
