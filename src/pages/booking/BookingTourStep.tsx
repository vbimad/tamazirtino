import { motion } from 'motion/react';
import {
  Calendar,
  Clock,
  Users,
  MapPin,
  Star,
  ArrowRight,
} from 'lucide-react';
import { BookingAvailabilityCalendar } from './BookingAvailabilityCalendar';
import { slideVariants, TIME_SLOTS } from './constants';
import type { BookingTourStepProps } from './types';

export function BookingTourStep({
  tour,
  title,
  cityName,
  date,
  setDate,
  timeSlot,
  setTimeSlot,
  adults,
  setAdults,
  children,
  setChildren,
  errors,
  setErrors,
  validateStep1,
  goToStep,
  t,
  language,
  formatPrice,
}: BookingTourStepProps) {
  return (
    <motion.div
      key="step1"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Tour summary card */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-[#FF5533]" />
          {t('Select Date & Time', 'اختر التاريخ والوقت', 'Sélectionnez la date et l\'heure')}
        </h2>

        {/* Tour mini card */}
        <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl mb-6">
          <img
            src={tour.image}
            alt={title}
            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 truncate">{title}</h3>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {tour.duration} {tour.duration_unit}
              </span>
              {cityName && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {cityName}
                </span>
              )}
              {tour.rating && (
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                  {tour.rating}
                </span>
              )}
            </div>
            <p className="text-[#FF5533] font-bold text-lg mt-1">
              {formatPrice(tour.price)}
              <span className="text-sm font-normal text-gray-400">
                /{t('person', 'شخص', 'personne')}
              </span>
            </p>
          </div>
        </div>

        {/* Availability Calendar */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-3">
            {t('Select Date', 'اختر التاريخ', 'Sélectionnez la date')} *
          </label>
          <div className={`border rounded-xl p-4 transition-colors ${
            errors.date ? 'border-red-400 bg-red-50/30' : 'border-gray-200'
          }`}>
            <BookingAvailabilityCalendar
              tourId={tour.id}
              maxCapacity={tour.max_capacity ?? 20}
              selectedDate={date}
              onSelectDate={(d) => {
                setDate(d);
                if (errors.date) setErrors((p) => ({ ...p, date: '' }));
              }}
              t={t}
              language={language}
            />
          </div>
          {errors.date && (
            <p className="text-red-500 text-xs mt-1">{errors.date}</p>
          )}
        </div>

        {/* Time slots */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="w-4 h-4 inline mr-1" />
            {t('Time Slot', 'الوقت', 'Créneau horaire')} *
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                onClick={() => {
                  setTimeSlot(slot);
                  if (errors.timeSlot) setErrors((p) => ({ ...p, timeSlot: '' }));
                }}
                className={`py-3 rounded-xl text-sm font-medium border transition-all ${
                  timeSlot === slot
                    ? 'bg-[#FF5533] text-white border-[#FF5533] shadow-md shadow-[#FF5533]/20'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-[#FF5533] hover:text-[#FF5533]'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
          {errors.timeSlot && (
            <p className="text-red-500 text-xs mt-1">{errors.timeSlot}</p>
          )}
        </div>

        {/* Guests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            <Users className="w-4 h-4 inline mr-1" />
            {t('Guests', 'الضيوف', 'Voyageurs')}
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Adults */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div>
                <p className="font-medium text-gray-900 text-sm">
                  {t('Adults', 'البالغون', 'Adultes')}
                </p>
                <p className="text-xs text-gray-500">{formatPrice(tour.price)} / {t('person', 'شخص', 'personne')}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setAdults(Math.max(1, adults - 1))}
                  disabled={adults <= 1}
                  className="w-9 h-9 rounded-full border-2 border-gray-200 text-gray-600 font-bold flex items-center justify-center hover:border-[#FF5533] hover:text-[#FF5533] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  -
                </button>
                <span className="w-6 text-center text-lg font-bold text-gray-900">
                  {adults}
                </span>
                <button
                  onClick={() => setAdults(Math.min(tour.max_capacity ?? 20, adults + 1))}
                  disabled={adults + children >= (tour.max_capacity ?? 20)}
                  className="w-9 h-9 rounded-full border-2 border-gray-200 text-gray-600 font-bold flex items-center justify-center hover:border-[#FF5533] hover:text-[#FF5533] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  +
                </button>
              </div>
            </div>

            {/* Children */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
              <div>
                <p className="font-medium text-gray-900 text-sm">
                  {t('Children', 'الأطفال', 'Enfants')}
                </p>
                <p className="text-xs text-gray-500">
                  {formatPrice(tour.price * 0.5)} / {t('child', 'طفل', 'enfant')} (50% {t('off', 'خصم', 'de réduction')})
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setChildren(Math.max(0, children - 1))}
                  disabled={children <= 0}
                  className="w-9 h-9 rounded-full border-2 border-gray-200 text-gray-600 font-bold flex items-center justify-center hover:border-[#FF5533] hover:text-[#FF5533] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  -
                </button>
                <span className="w-6 text-center text-lg font-bold text-gray-900">
                  {children}
                </span>
                <button
                  onClick={() => setChildren(Math.min(tour.max_capacity ?? 20, children + 1))}
                  disabled={adults + children >= (tour.max_capacity ?? 20)}
                  className="w-9 h-9 rounded-full border-2 border-gray-200 text-gray-600 font-bold flex items-center justify-center hover:border-[#FF5533] hover:text-[#FF5533] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex justify-end">
        <button
          onClick={() => validateStep1() && goToStep(2)}
          className="flex items-center justify-center gap-2 bg-[#FF5533] text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-[#e64a2e] transition-all shadow-lg shadow-[#FF5533]/20 hover:shadow-xl hover:shadow-[#FF5533]/30 w-full sm:w-auto"
        >
          {t('Next: Your Info', 'التالي: معلوماتك', 'Suivant : Vos infos')}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
