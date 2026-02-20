import { useParams, Link } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';

import {
  BookingStepIndicator,
  BookingTourStep,
  BookingDetailsStep,
  BookingCouponStep,
  BookingPaymentStep,
  BookingConfirmation,
  BookingSidebar,
} from './booking';
import { useBooking } from './booking/useBooking';

export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t, language, formatPrice, currency } = useSettings();

  const b = useBooking({ slug, t, language, formatPrice, currency });

  // --------------- Loading state ---------------
  if (b.loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#FF5533] mx-auto mb-4" />
          <p className="text-gray-500">{t('Loading tour...', 'جاري تحميل الجولة...', 'Chargement de l\'excursion...')}</p>
        </div>
      </div>
    );
  }

  // --------------- Not found ---------------
  if (!b.tour) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="text-8xl font-bold text-gray-200">404</div>
            <h1 className="text-3xl font-bold text-gray-900">
              {t('Tour Not Found', 'الجولة غير موجودة', 'Excursion introuvable')}
            </h1>
            <Link
              to="/"
              className="inline-flex items-center gap-2 bg-[#FF5533] text-white px-6 py-3 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 w-full">
        {/* Back */}
        <Link
          to={`/tours/${b.tour.slug}`}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-[#FF5533] transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          {t('Back to Tour', 'العودة للجولة', 'Retour à l\'excursion')}
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
          {t('Book Your Experience', 'احجز تجربتك', 'Réservez votre expérience')}
        </h1>
        <p className="text-gray-500 mb-6">{b.title}</p>

        {/* Step Indicator */}
        <BookingStepIndicator currentStep={b.step} t={t} />

        {/* Main content grid: steps + sidebar */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Steps */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait" custom={b.direction}>
              {b.step === 1 && (
                <BookingTourStep
                  tour={b.tour}
                  title={b.title}
                  cityName={b.cityName}
                  date={b.date}
                  setDate={b.setDate}
                  timeSlot={b.timeSlot}
                  setTimeSlot={b.setTimeSlot}
                  adults={b.adults}
                  setAdults={b.setAdults}
                  children={b.children}
                  setChildren={b.setChildren}
                  errors={b.errors}
                  setErrors={b.setErrors}
                  validateStep1={b.validateStep1}
                  goToStep={b.goToStep}
                  t={t}
                  language={language}
                  formatPrice={formatPrice}
                />
              )}

              {b.step === 2 && (
                <BookingDetailsStep
                  name={b.name}
                  setName={b.setName}
                  email={b.email}
                  setEmail={b.setEmail}
                  phone={b.phone}
                  setPhone={b.setPhone}
                  specialRequests={b.specialRequests}
                  setSpecialRequests={b.setSpecialRequests}
                  hotelPickup={b.hotelPickup}
                  setHotelPickup={b.setHotelPickup}
                  hotelName={b.hotelName}
                  setHotelName={b.setHotelName}
                  hotelAddress={b.hotelAddress}
                  setHotelAddress={b.setHotelAddress}
                  roomNumber={b.roomNumber}
                  setRoomNumber={b.setRoomNumber}
                  errors={b.errors}
                  setErrors={b.setErrors}
                  validateStep2={b.validateStep2}
                  goToStep={b.goToStep}
                  t={t}
                />
              )}

              {b.step === 3 && (
                <BookingCouponStep
                  tour={b.tour}
                  couponCode={b.couponCode}
                  setCouponCode={b.setCouponCode}
                  coupon={b.coupon}
                  couponMessage={b.couponMessage}
                  couponLoading={b.couponLoading}
                  handleValidateCoupon={b.handleValidateCoupon}
                  handleRemoveCoupon={b.handleRemoveCoupon}
                  adults={b.adults}
                  children={b.children}
                  subtotal={b.subtotal}
                  discount={b.discount}
                  totalPrice={b.totalPrice}
                  goToStep={b.goToStep}
                  t={t}
                  formatPrice={formatPrice}
                />
              )}

              {b.step === 4 && (
                <BookingPaymentStep
                  tour={b.tour}
                  title={b.title}
                  date={b.date}
                  timeSlot={b.timeSlot}
                  adults={b.adults}
                  children={b.children}
                  name={b.name}
                  email={b.email}
                  hotelPickup={b.hotelPickup}
                  hotelName={b.hotelName}
                  hotelAddress={b.hotelAddress}
                  roomNumber={b.roomNumber}
                  subtotal={b.subtotal}
                  discount={b.discount}
                  totalPrice={b.totalPrice}
                  coupon={b.coupon}
                  paymentMethod={b.paymentMethod}
                  setPaymentMethod={b.setPaymentMethod}
                  submitting={b.submitting}
                  paymentError={b.paymentError}
                  setPaymentError={b.setPaymentError}
                  handlePaymentSuccess={b.handlePaymentSuccess}
                  handleCashPayment={b.handleCashPayment}
                  goToStep={b.goToStep}
                  t={t}
                  formatPrice={formatPrice}
                  currency={currency}
                />
              )}

              {b.step === 5 && (
                <BookingConfirmation
                  tour={b.tour}
                  title={b.title}
                  date={b.date}
                  timeSlot={b.timeSlot}
                  adults={b.adults}
                  children={b.children}
                  name={b.name}
                  email={b.email}
                  phone={b.phone}
                  hotelPickup={b.hotelPickup}
                  hotelName={b.hotelName}
                  hotelAddress={b.hotelAddress}
                  roomNumber={b.roomNumber}
                  totalPrice={b.totalPrice}
                  discount={b.discount}
                  coupon={b.coupon}
                  paymentMethod={b.paymentMethod}
                  bookingRef={b.bookingRef}
                  t={t}
                  formatPrice={formatPrice}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Right sidebar */}
          {b.step < 5 && (
            <BookingSidebar
              tour={b.tour}
              title={b.title}
              cityName={b.cityName}
              adults={b.adults}
              children={b.children}
              discount={b.discount}
              totalPrice={b.totalPrice}
              language={language}
              t={t}
              formatPrice={formatPrice}
            />
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
