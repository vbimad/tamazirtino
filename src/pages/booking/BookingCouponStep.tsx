import { motion } from 'motion/react';
import {
  Tag,
  Check,
  X,
  Loader2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import { slideVariants } from './constants';
import type { BookingCouponStepProps } from './types';

export function BookingCouponStep({
  tour,
  couponCode,
  setCouponCode,
  coupon,
  couponMessage,
  couponLoading,
  handleValidateCoupon,
  handleRemoveCoupon,
  adults,
  children,
  discount,
  totalPrice,
  goToStep,
  t,
  formatPrice,
}: BookingCouponStepProps) {
  return (
    <motion.div
      key="step3"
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
          <Tag className="w-5 h-5 text-[#FF5533]" />
          {t('Have a Coupon?', 'هل لديك قسيمة؟', 'Avez-vous un coupon ?')}
        </h2>

        <p className="text-gray-500 text-sm">
          {t(
            'Enter your coupon code below to get a discount on your booking. If you don\'t have one, you can skip this step.',
            'أدخل رمز القسيمة أدناه للحصول على خصم على حجزك. إذا لم يكن لديك، يمكنك تخطي هذه الخطوة.',
            'Entrez votre code coupon ci-dessous pour obtenir une réduction sur votre réservation. Si vous n\'en avez pas, vous pouvez passer cette étape.',
          )}
        </p>

        {coupon ? (
          <div className="flex items-center justify-between p-4 rounded-xl border-2 border-green-200 bg-green-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Check className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <span className="font-bold text-green-700">{coupon.code}</span>
                <p className="text-sm text-green-600">
                  {coupon.type === 'percentage'
                    ? `${coupon.value}% ${t('off', 'خصم', 'de réduction')}`
                    : `${formatPrice(coupon.value)} ${t('off', 'خصم', 'de réduction')}`}
                  {' '}- {t('Saving', 'توفير', 'Économie de')} {formatPrice(discount)}
                </p>
              </div>
            </div>
            <button
              onClick={handleRemoveCoupon}
              className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          <div className="flex gap-3">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder={t('Enter coupon code', 'أدخل رمز القسيمة', 'Entrez le code coupon')}
              className="flex-1 border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors uppercase text-lg tracking-wider font-medium"
            />
            <button
              onClick={handleValidateCoupon}
              disabled={couponLoading || !couponCode.trim()}
              className="bg-gray-900 text-white px-6 py-3 rounded-xl font-medium hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center gap-2 whitespace-nowrap"
            >
              {couponLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {t('Apply', 'تطبيق', 'Appliquer')}
            </button>
          </div>
        )}

        {couponMessage && !coupon && (
          <p className="text-sm text-red-500 flex items-center gap-1">
            <X className="w-4 h-4" />
            {couponMessage}
          </p>
        )}

        {/* Price preview */}
        <div className="bg-gray-50 rounded-xl p-5 space-y-3">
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
              <span>{t('Coupon Discount', 'خصم القسيمة', 'Réduction coupon')} ({coupon?.code})</span>
              <span>-{formatPrice(discount)}</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-3 flex justify-between font-bold text-gray-900 text-lg">
            <span>{t('Total', 'الإجمالي', 'Total')}</span>
            <span className="text-[#FF5533]">{formatPrice(totalPrice)}</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex flex-col-reverse sm:flex-row justify-between gap-3">
        <button
          onClick={() => goToStep(2)}
          className="flex items-center justify-center gap-2 text-gray-600 hover:text-gray-900 px-6 py-3 rounded-xl font-medium transition-colors w-full sm:w-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('Back', 'رجوع', 'Retour')}
        </button>
        <button
          onClick={() => goToStep(4)}
          className="flex items-center justify-center gap-2 bg-[#FF5533] text-white px-8 py-3.5 rounded-xl font-semibold hover:bg-[#e64a2e] transition-all shadow-lg shadow-[#FF5533]/20 w-full sm:w-auto"
        >
          {t('Next: Payment', 'التالي: الدفع', 'Suivant : Paiement')}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}
