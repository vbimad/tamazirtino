import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  Mail,
  Phone,
  MessageSquare,
  Truck,
  Hotel,
  Building2,
  DoorOpen,
  Clock,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { slideVariants } from './constants';
import type { BookingDetailsStepProps } from './types';

export function BookingDetailsStep({
  name,
  setName,
  email,
  setEmail,
  phone,
  setPhone,
  specialRequests,
  setSpecialRequests,
  hotelPickup,
  setHotelPickup,
  hotelName,
  setHotelName,
  hotelAddress,
  setHotelAddress,
  roomNumber,
  setRoomNumber,
  errors,
  setErrors,
  validateStep2,
  goToStep,
  t,
}: BookingDetailsStepProps) {
  return (
    <motion.div
      key="step2"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <User className="w-5 h-5 text-[#FF5533]" />
          {t('Your Information', 'معلوماتك', 'Vos informations')}
        </h2>

        {/* Full Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('Full Name', 'الاسم الكامل', 'Nom complet')} *
          </label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder={t('John Doe', 'محمد أحمد', 'Jean Dupont')}
              className={`w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                errors.name ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
          </div>
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('Email', 'البريد الإلكتروني', 'E-mail')} *
          </label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((p) => ({ ...p, email: '' }));
              }}
              placeholder="email@example.com"
              className={`w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                errors.email ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
          </div>
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t('Phone', 'الهاتف', 'Téléphone')} *
          </label>
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
              }}
              placeholder="+212 6XX-XXXXXX"
              className={`w-full border rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                errors.phone ? 'border-red-400 bg-red-50' : 'border-gray-300'
              }`}
            />
          </div>
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
        </div>

        {/* Special Requests */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MessageSquare className="w-4 h-4 inline mr-1" />
            {t('Special Requests', 'طلبات خاصة', 'Demandes spéciales')} ({t('optional', 'اختياري', 'facultatif')})
          </label>
          <textarea
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            rows={3}
            placeholder={t(
              'Dietary requirements, pickup location, etc.',
              'متطلبات غذائية، موقع الاستلام، إلخ.',
              'Régime alimentaire, lieu de prise en charge, etc.',
            )}
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors resize-none"
          />
        </div>

        {/* Hotel Pickup */}
        <div className="border-t border-gray-100 pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center">
                <Truck className="w-5 h-5 text-[#FF5533]" />
              </div>
              <div>
                <p className="font-medium text-gray-900">
                  {t('Need hotel pickup?', 'هل تحتاج توصيل من الفندق؟', 'Besoin d\'un transfert depuis l\'hôtel ?')}
                </p>
                <p className="text-xs text-gray-500">
                  {t('We\'ll pick you up from your hotel', 'سنقوم باصطحابك من فندقك', 'Nous viendrons vous chercher à votre hôtel')}
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hotelPickup}
              onClick={() => setHotelPickup(!hotelPickup)}
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 ${
                hotelPickup ? 'bg-[#FF5533]' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                  hotelPickup ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <AnimatePresence>
            {hotelPickup && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="space-y-4 p-4 bg-orange-50/50 rounded-xl border border-orange-100">
                  {/* Hotel Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Hotel className="w-4 h-4 inline mr-1" />
                      {t('Hotel Name', 'اسم الفندق', 'Nom de l\'hôtel')} *
                    </label>
                    <input
                      type="text"
                      value={hotelName}
                      onChange={(e) => {
                        setHotelName(e.target.value);
                        if (errors.hotelName) setErrors((p) => ({ ...p, hotelName: '' }));
                      }}
                      placeholder={t('e.g. Riad Fes Maya', 'مثال: رياض فاس مايا', 'ex. Riad Fes Maya')}
                      className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                        errors.hotelName ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'
                      }`}
                    />
                    {errors.hotelName && <p className="text-red-500 text-xs mt-1">{errors.hotelName}</p>}
                  </div>

                  {/* Hotel Address */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Building2 className="w-4 h-4 inline mr-1" />
                      {t('Hotel Address / Area', 'عنوان / منطقة الفندق', 'Adresse / Quartier de l\'hôtel')} ({t('optional', 'اختياري', 'facultatif')})
                    </label>
                    <input
                      type="text"
                      value={hotelAddress}
                      onChange={(e) => setHotelAddress(e.target.value)}
                      placeholder={t('e.g. Medina, near Bab Boujloud', 'مثال: المدينة القديمة، بالقرب من باب بوجلود', 'ex. Médina, près de Bab Boujloud')}
                      className="w-full border border-gray-300 bg-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors"
                    />
                  </div>

                  {/* Room Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DoorOpen className="w-4 h-4 inline mr-1" />
                      {t('Room Number', 'رقم الغرفة', 'Numéro de chambre')} ({t('optional', 'اختياري', 'facultatif')})
                    </label>
                    <input
                      type="text"
                      value={roomNumber}
                      onChange={(e) => setRoomNumber(e.target.value)}
                      placeholder={t('e.g. 204', 'مثال: 204', 'ex. 204')}
                      className="w-full border border-gray-300 bg-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors"
                    />
                  </div>

                  {/* Pickup note */}
                  <div className="flex items-start gap-2 p-3 bg-white rounded-lg border border-orange-200">
                    <Clock className="w-4 h-4 text-[#FF5533] mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-gray-600">
                      {t(
                        'Our driver will pick you up 30 minutes before the tour',
                        'سيقوم سائقنا باصطحابك قبل 30 دقيقة من الجولة',
                        'Notre chauffeur viendra vous chercher 30 minutes avant l\'excursion',
                      )}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-col-reverse sm:flex-row justify-between gap-3">
        <button
          onClick={() => goToStep(1)}
          className="flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 px-6 py-3 rounded-xl font-medium transition-colors w-full sm:w-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('Back', 'رجوع', 'Retour')}
        </button>
        <button
          onClick={() => validateStep2() && goToStep(3)}
          className="flex items-center justify-center gap-2 bg-[#FF5533] text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-[#e64a2e] transition-all shadow-lg shadow-[#FF5533]/20 w-full sm:w-auto"
        >
          {t('Next: Coupon', 'التالي: قسيمة', 'Suivant : Coupon')}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
