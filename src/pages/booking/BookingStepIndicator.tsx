import { motion } from 'motion/react';
import {
  MapPin,
  User,
  Tag,
  CreditCard,
  CheckCircle,
  Check,
} from 'lucide-react';
import type { BookingStepIndicatorProps } from './types';

export function BookingStepIndicator({
  currentStep,
  t,
}: BookingStepIndicatorProps) {
  const steps = [
    { num: 1, label: t('Tour', 'الجولة', 'Excursion'), icon: MapPin },
    { num: 2, label: t('Details', 'التفاصيل', 'Détails'), icon: User },
    { num: 3, label: t('Coupon', 'قسيمة', 'Coupon'), icon: Tag },
    { num: 4, label: t('Payment', 'الدفع', 'Paiement'), icon: CreditCard },
    { num: 5, label: t('Done', 'تم', 'Terminé'), icon: CheckCircle },
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-3">
        {steps.map(({ num, label, icon: Icon }, idx) => (
          <div key={num} className="flex items-center flex-1">
            <div className="flex flex-col items-center relative z-10">
              <div
                className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  currentStep > num
                    ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                    : currentStep === num
                    ? 'bg-[#FF5533] text-white shadow-lg shadow-[#FF5533]/30 scale-110'
                    : 'bg-gray-100 text-gray-400'
                }`}
              >
                {currentStep > num ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </div>
              <span
                className={`text-[10px] sm:text-xs mt-1.5 font-medium transition-colors ${
                  currentStep >= num ? 'text-gray-900' : 'text-gray-400'
                }`}
              >
                {label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className="flex-1 mx-1 sm:mx-2">
                <div className="h-1 rounded-full bg-gray-100 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ width: '0%' }}
                    animate={{
                      width: currentStep > num ? '100%' : '0%',
                      backgroundColor: currentStep > num ? '#22c55e' : '#FF5533',
                    }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
