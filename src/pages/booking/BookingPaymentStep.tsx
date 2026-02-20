import { motion } from 'motion/react';
import {
  CreditCard,
  Check,
  CheckCircle,
  Loader2,
  Shield,
  Truck,
  Banknote,
  ArrowLeft,
} from 'lucide-react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { PAYPAL_CLIENT_ID, isPayPalConfigured, slideVariants } from './constants';
import type { BookingPaymentStepProps } from './types';

export function BookingPaymentStep({
  tour,
  title,
  date,
  timeSlot,
  adults,
  children,
  name,
  email,
  hotelPickup,
  hotelName,
  hotelAddress,
  roomNumber,
  subtotal,
  discount,
  totalPrice,
  coupon,
  paymentMethod,
  setPaymentMethod,
  submitting,
  paymentError,
  setPaymentError,
  handlePaymentSuccess,
  handleCashPayment,
  goToStep,
  t,
  formatPrice,
  currency,
}: BookingPaymentStepProps) {
  return (
    <motion.div
      key="step4"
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
          <CreditCard className="w-5 h-5 text-[#FF5533]" />
          {t('Review & Pay', 'مراجعة ودفع', 'Vérifier et payer')}
        </h2>

        {/* Booking summary */}
        <div className="space-y-4">
          <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
            <img
              src={tour.image}
              alt={title}
              className="w-16 h-16 rounded-lg object-cover flex-shrink-0"
            />
            <div>
              <h3 className="font-bold text-gray-900">{title}</h3>
              <p className="text-sm text-gray-500">
                {tour.duration} {tour.duration_unit}
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500">{t('Date', 'التاريخ', 'Date')}</p>
              <p className="font-medium text-gray-900">{date}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500">{t('Time', 'الوقت', 'Heure')}</p>
              <p className="font-medium text-gray-900">{timeSlot}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500">{t('Guests', 'الضيوف', 'Voyageurs')}</p>
              <p className="font-medium text-gray-900">
                {adults} {t('adult(s)', 'بالغ(ون)', 'adulte(s)')}
                {children > 0 && `, ${children} ${t('child(ren)', 'طفل(أطفال)', 'enfant(s)')}`}
              </p>
            </div>
            <div className="p-3 bg-gray-50 rounded-xl">
              <p className="text-xs text-gray-500">{t('Contact', 'جهة الاتصال', 'Contact')}</p>
              <p className="font-medium text-gray-900 text-sm truncate">{name}</p>
              <p className="text-xs text-gray-500 truncate">{email}</p>
            </div>
          </div>

          {/* Hotel pickup info in review */}
          {hotelPickup && (
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100">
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

          {/* Price breakdown */}
          <div className="border-t border-gray-100 pt-4 space-y-2">
            <div className="flex justify-between text-gray-600 text-sm">
              <span>{t('Subtotal', 'المجموع الفرعي', 'Sous-total')}</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600 text-sm">
                <span>
                  {t('Discount', 'الخصم', 'Réduction')} ({coupon?.code})
                </span>
                <span>-{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t border-gray-100">
              <span>{t('Total', 'الإجمالي', 'Total')}</span>
              <span className="text-[#FF5533]">{formatPrice(totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Payment Method Selection */}
        <div className="border-t border-gray-100 pt-6">
          <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-5">
            <Shield className="w-4 h-4 text-green-500" />
            <span className="font-semibold">{t('Secure Payment', 'دفع آمن', 'Paiement sécurisé')}</span>
          </div>

          {/* Payment Method Options */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {t('Select Payment Method', 'اختر طريقة الدفع', 'Choisir le mode de paiement')}
            </label>
            <div className="grid sm:grid-cols-2 gap-3">
              {/* PayPal Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('paypal')}
                disabled={!isPayPalConfigured}
                className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                  paymentMethod === 'paypal'
                    ? 'border-[#FF5533] bg-orange-50 shadow-md shadow-[#FF5533]/10'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                } ${!isPayPalConfigured ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    paymentMethod === 'paypal' ? 'bg-[#FF5533] text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">PayPal</p>
                    <p className="text-xs text-gray-500">
                      {t('Pay securely with PayPal', 'ادفع بأمان عبر PayPal', 'Payez en toute sécurité avec PayPal')}
                    </p>
                  </div>
                  {paymentMethod === 'paypal' && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#FF5533] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                {!isPayPalConfigured && (
                  <p className="text-xs text-yellow-600 mt-2">
                    {t('Not available', 'غير متاح', 'Non disponible')}
                  </p>
                )}
              </button>

              {/* Cash on Arrival Option */}
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                  paymentMethod === 'cash'
                    ? 'border-[#FF5533] bg-orange-50 shadow-md shadow-[#FF5533]/10'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    paymentMethod === 'cash' ? 'bg-[#FF5533] text-white' : 'bg-gray-100 text-gray-500'
                  }`}>
                    <Banknote className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {t('Cash on Arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {t('Pay in cash when you arrive', 'ادفع نقدا عند وصولك', 'Payez en espèces à votre arrivée')}
                    </p>
                  </div>
                  {paymentMethod === 'cash' && (
                    <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#FF5533] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* PayPal Payment Section */}
          {paymentMethod === 'paypal' && isPayPalConfigured && (
            <div className="border border-gray-200 rounded-xl p-5 bg-gray-50/50">
              <PayPalScriptProvider
                options={{
                  clientId: PAYPAL_CLIENT_ID,
                  currency: currency || 'USD',
                  intent: 'capture',
                }}
              >
                <PayPalButtons
                  style={{ layout: 'vertical', shape: 'rect', label: 'paypal', color: 'gold' }}
                  disabled={submitting}
                  createOrder={(_data, actions) => {
                    return actions.order.create({
                      intent: 'CAPTURE',
                      purchase_units: [
                        {
                          description: title,
                          amount: {
                            currency_code: currency || 'USD',
                            value: totalPrice.toFixed(2),
                          },
                          custom_id: `booking-${tour.id}-${Date.now()}`,
                        },
                      ],
                    });
                  }}
                  onApprove={async (data, actions) => {
                    if (!actions.order) return;
                    const details = await actions.order.capture();
                    await handlePaymentSuccess(details.id || data.orderID || '');
                  }}
                  onError={(err) => {
                    console.error('PayPal error:', err);
                    setPaymentError(
                      t(
                        'Payment failed. Please try again.',
                        'فشل الدفع. يرجى المحاولة مرة أخرى.',
                        'Le paiement a échoué. Veuillez réessayer.',
                      ),
                    );
                  }}
                  onCancel={() => {
                    setPaymentError(
                      t(
                        'Payment cancelled.',
                        'تم إلغاء الدفع.',
                        'Paiement annulé.',
                      ),
                    );
                  }}
                />
              </PayPalScriptProvider>

              <p className="text-center text-xs text-gray-400 mt-3">
                {t('Powered by PayPal', 'مدعوم من PayPal', 'Propulsé par PayPal')}
              </p>
            </div>
          )}

          {/* PayPal not configured message */}
          {paymentMethod === 'paypal' && !isPayPalConfigured && (
            <div className="text-center py-8 bg-yellow-50 rounded-xl border border-yellow-200">
              <CreditCard className="w-10 h-10 text-yellow-500 mx-auto mb-3" />
              <p className="text-yellow-800 font-medium mb-1">
                {t('PayPal Not Configured', 'PayPal غير مهيأ', 'PayPal non configuré')}
              </p>
              <p className="text-yellow-600 text-sm max-w-md mx-auto">
                {t(
                  'PayPal is not configured yet. Please select Cash on Arrival or contact the administrator.',
                  'لم يتم تكوين PayPal بعد. يرجى اختيار الدفع عند الوصول أو الاتصال بالمسؤول.',
                  'PayPal n\'est pas encore configuré. Veuillez choisir Paiement à l\'arrivée ou contacter l\'administrateur.',
                )}
              </p>
            </div>
          )}

          {/* Cash on Arrival Section */}
          {paymentMethod === 'cash' && (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Banknote className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-green-800">
                      {t('Cash on Arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée')}
                    </p>
                    <p className="text-sm text-green-700 mt-1">
                      {t(
                        'Pay the full amount in cash when you arrive at the meeting point. Please bring the exact amount if possible.',
                        'ادفع المبلغ الكامل نقدا عند وصولك إلى نقطة الالتقاء. يرجى إحضار المبلغ المحدد إن أمكن.',
                        'Payez le montant total en espèces à votre arrivée au point de rencontre. Veuillez apporter le montant exact si possible.',
                      )}
                    </p>
                    <div className="mt-3 p-3 bg-white rounded-lg border border-green-200">
                      <p className="text-sm text-gray-600">
                        {t('Amount to pay on arrival:', 'المبلغ المستحق عند الوصول:', 'Montant à payer à l\'arrivée :')}
                      </p>
                      <p className="text-2xl font-bold text-[#FF5533]">
                        {formatPrice(totalPrice)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCashPayment}
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-[#FF5533] text-white px-8 py-4 rounded-xl font-semibold hover:bg-[#e64a2e] transition-all shadow-lg shadow-[#FF5533]/20 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {t('Processing...', 'جاري المعالجة...', 'Traitement en cours...')}
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5" />
                    {t('Confirm Booking (Pay on Arrival)', 'تأكيد الحجز (الدفع عند الوصول)', 'Confirmer la réservation (Payer à l\'arrivée)')}
                  </>
                )}
              </button>

              <p className="text-center text-xs text-gray-500">
                {t(
                  'Your booking will be reserved. Payment is required at arrival.',
                  'سيتم حجز موعدك. الدفع مطلوب عند الوصول.',
                  'Votre réservation sera enregistrée. Le paiement est requis à l\'arrivée.',
                )}
              </p>
            </div>
          )}

          {paymentError && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl">
              <p className="text-red-600 text-sm text-center">{paymentError}</p>
            </div>
          )}

          {submitting && paymentMethod === 'paypal' && (
            <div className="flex items-center justify-center gap-3 mt-4 text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{t('Processing your booking...', 'جاري معالجة حجزك...', 'Traitement de votre réservation...')}</span>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-gray-400">
          {t(
            'By completing this booking, you agree to our Terms & Conditions.',
            'باستكمال هذا الحجز، فإنك توافق على الشروط والأحكام الخاصة بنا.',
            'En finalisant cette réservation, vous acceptez nos conditions générales.',
          )}
        </p>
      </div>

      {/* Back */}
      <div className="flex justify-start">
        <button
          onClick={() => goToStep(3)}
          className="flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 px-6 py-3 rounded-xl font-medium transition-colors w-full sm:w-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('Back', 'رجوع', 'Retour')}
        </button>
      </div>
    </motion.div>
  );
}
