import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import {
  CheckCircle,
  Truck,
} from 'lucide-react';
import BookingConfirmationPDF from '../../components/BookingConfirmationPDF';
import { slideVariants } from './constants';
import type { BookingConfirmationProps } from './types';

export function BookingConfirmation({
  tour,
  title,
  date,
  timeSlot,
  adults,
  children,
  name,
  email,
  phone,
  hotelPickup,
  hotelName,
  hotelAddress,
  roomNumber,
  totalPrice,
  discount,
  coupon,
  paymentMethod,
  bookingRef,
  t,
  formatPrice,
}: BookingConfirmationProps) {
  return (
    <motion.div
      key="step5"
      custom={1}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="bg-white rounded-2xl p-8 sm:p-12 shadow-sm text-center">
        {/* Success icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-12 h-12 text-green-600" />
        </motion.div>

        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
          {t('Booking Confirmed!', 'تم تأكيد الحجز!', 'Réservation confirmée !')}
        </h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          {paymentMethod === 'cash'
            ? t(
                'Your booking has been reserved. A confirmation email has been sent to your inbox. Please pay in cash upon arrival.',
                'تم حجز موعدك. تم إرسال بريد إلكتروني للتأكيد إلى صندوق الوارد الخاص بك. يرجى الدفع نقدا عند الوصول.',
                'Votre réservation a été enregistrée. Un e-mail de confirmation a été envoyé. Veuillez payer en espèces à l\'arrivée.',
              )
            : t(
                'Your booking has been confirmed. A confirmation email has been sent to your inbox.',
                'تم تأكيد حجزك. تم إرسال بريد إلكتروني للتأكيد إلى صندوق الوارد الخاص بك.',
                'Votre réservation a été confirmée. Un e-mail de confirmation a été envoyé.',
              )}
        </p>

        {/* Booking details card */}
        <div className="bg-gray-50 rounded-xl p-6 max-w-md mx-auto mb-8 text-left space-y-3">
          {bookingRef && (
            <div>
              <p className="text-xs text-gray-500">
                {t('Booking Reference', 'رقم الحجز', 'Référence de réservation')}
              </p>
              <p className="font-mono font-bold text-gray-900 text-lg tracking-wider">
                #{bookingRef}
              </p>
            </div>
          )}
          <div>
            <p className="text-xs text-gray-500">{t('Tour', 'الجولة', 'Excursion')}</p>
            <p className="font-medium text-gray-900">{title}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-gray-500">{t('Date', 'التاريخ', 'Date')}</p>
              <p className="font-medium text-gray-900">{date}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">{t('Time', 'الوقت', 'Heure')}</p>
              <p className="font-medium text-gray-900">{timeSlot}</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-500">{t('Guests', 'الضيوف', 'Voyageurs')}</p>
            <p className="font-medium text-gray-900">
              {adults} {t('adult(s)', 'بالغ(ون)', 'adulte(s)')}
              {children > 0 && `, ${children} ${t('child(ren)', 'طفل(أطفال)', 'enfant(s)')}`}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">{t('Customer', 'العميل', 'Client')}</p>
            <p className="font-medium text-gray-900">{name}</p>
            <p className="text-sm text-gray-500">{email}</p>
          </div>
          {/* Hotel pickup in confirmation */}
          {hotelPickup && hotelName && (
            <div className="bg-orange-50 rounded-lg p-3 border border-orange-100">
              <p className="text-xs text-orange-600 font-medium flex items-center gap-1">
                <Truck className="w-3.5 h-3.5" />
                {t('Hotel Pickup', 'التوصيل من الفندق', 'Transfert hôtel')}
              </p>
              <p className="font-medium text-gray-900 text-sm mt-1">{hotelName}</p>
              {hotelAddress && <p className="text-xs text-gray-500">{hotelAddress}</p>}
              {roomNumber && (
                <p className="text-xs text-gray-500">
                  {t('Room', 'غرفة', 'Chambre')}: {roomNumber}
                </p>
              )}
            </div>
          )}
          <div className="border-t border-gray-200 pt-3">
            <p className="text-xs text-gray-500">
              {paymentMethod === 'cash'
                ? t('Amount Due on Arrival', 'المبلغ المستحق عند الوصول', 'Montant dû à l\'arrivée')
                : t('Total Paid', 'المبلغ المدفوع', 'Total payé')}
            </p>
            <p className="font-bold text-[#FF5533] text-2xl">
              {formatPrice(totalPrice)}
            </p>
          </div>
          <div className="flex items-center gap-2 pt-2">
            {paymentMethod === 'cash' ? (
              <>
                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                <span className="text-sm font-medium text-yellow-700">
                  {t('Pay on Arrival', 'الدفع عند الوصول', 'Payer à l\'arrivée')}
                </span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-sm font-medium text-green-700">
                  {t('Payment Successful', 'تم الدفع بنجاح', 'Paiement réussi')}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Print / Download buttons */}
        <div className="max-w-md mx-auto mb-8">
          <BookingConfirmationPDF
            bookingRef={bookingRef}
            tourName={title}
            date={date}
            timeSlot={timeSlot}
            adults={adults}
            children={children}
            totalPrice={totalPrice}
            customerName={name}
            customerEmail={email}
            customerPhone={phone}
            paymentMethod={paymentMethod === 'cash' ? t('Cash on Arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée') : 'PayPal'}
            hotelPickup={hotelPickup}
            hotelName={hotelName}
            hotelAddress={hotelAddress}
            roomNumber={roomNumber}
            couponCode={coupon?.code}
            discount={discount}
            isPaid={paymentMethod !== 'cash'}
          />
        </div>

        <div className="space-y-3 max-w-sm mx-auto">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full bg-[#FF5533] text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-[#e64a2e] transition-colors"
          >
            {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
          </Link>
          <Link
            to={`/tours/${tour.slug}`}
            className="flex items-center justify-center gap-2 w-full border-2 border-gray-200 text-gray-700 px-8 py-3 rounded-xl font-medium hover:border-[#FF5533] hover:text-[#FF5533] transition-colors"
          >
            {t('View Tour', 'عرض الجولة', 'Voir l\'excursion')}
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
