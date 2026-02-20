// ============================================================================
// Tamazirtino - Professional Transport Booking Modal
// Multi-step booking system with dynamic pricing
// ============================================================================

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  Users,
  MapPin,
  Car,
  Plane,
  ArrowRight,
  Check,
  AlertCircle,
  ChevronLeft,
  CreditCard,
  FileText,
  CheckCircle2,
  Copy,
  Loader2,
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { createTransportBooking } from '../lib/db/transportBookings';
import { sendTransportConfirmation } from '../lib/emailService';
import type { TransportService, TransportBooking } from '../types';
import { toast } from 'sonner';

// ─── Pricing Configuration ───────────────────────────────────────────────────
// Airport to Hotel transfers: Agadir Airport to Hotels in Agadir/Taghazout
// Distance: ~35 KM, Duration: ~30 minutes

interface PriceTier {
  passengers: number;
  maxPassengers: number;
  priceGBP: number;
  priceEUR: number;
  label: string;
}

const PRICE_TIERS: PriceTier[] = [
  { passengers: 1, maxPassengers: 1, priceGBP: 20, priceEUR: 25, label: '1 passenger' },
  { passengers: 2, maxPassengers: 2, priceGBP: 25, priceEUR: 30, label: '2 passengers' },
  { passengers: 3, maxPassengers: 3, priceGBP: 30, priceEUR: 35, label: '3 passengers' },
  { passengers: 4, maxPassengers: 4, priceGBP: 35, priceEUR: 40, label: '4 passengers' },
  { passengers: 5, maxPassengers: 7, priceGBP: 50, priceEUR: 55, label: '5-7 passengers' },
  { passengers: 8, maxPassengers: 10, priceGBP: 65, priceEUR: 70, label: '8-10 passengers' },
  { passengers: 11, maxPassengers: 15, priceGBP: 90, priceEUR: 95, label: '11-15 passengers' },
  { passengers: 16, maxPassengers: 30, priceGBP: 200, priceEUR: 235, label: '16-30 passengers' },
];

function getPriceForPassengers(count: number): { gbp: number; eur: number } {
  for (const tier of PRICE_TIERS) {
    if (count <= tier.maxPassengers) {
      return { gbp: tier.priceGBP, eur: tier.priceEUR };
    }
  }
  // Default to highest tier
  return { gbp: 200, eur: 235 };
}

// ─── Pickup/Dropoff Locations ───────────────────────────────────────────────

const PICKUP_LOCATIONS = [
  { id: 'agadir-airport', name_en: 'Agadir Al Massira Airport', name_ar: 'مطار أغادير المسيرة' },
  { id: 'hotel-agadir', name_en: 'Hotel in Agadir', name_ar: 'فندق في أغادير' },
  { id: 'hotel-taghazout', name_en: 'Hotel in Taghazout', name_ar: 'فندق في تغازوت' },
];

const DROPOFF_LOCATIONS = [
  { id: 'agadir-airport', name_en: 'Agadir Al Massira Airport', name_ar: 'مطار أغادير المسيرة' },
  { id: 'hotel-agadir', name_en: 'Hotel in Agadir', name_ar: 'فندق في أغادير' },
  { id: 'hotel-taghazout', name_en: 'Hotel in Taghazout', name_ar: 'فندق في تغازوت' },
];

// ─── Types ───────────────────────────────────────────────────────────────────

interface TransportBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  service?: TransportService;
}

type BookingStep = 'route' | 'details' | 'review' | 'confirmation';

interface FormData {
  pickupLocation: string;
  pickupLocationCustom: string;
  dropoffLocation: string;
  dropoffLocationCustom: string;
  pickupDate: string;
  pickupTime: string;
  passengers: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  flightNumber: string;
  specialRequests: string;
  currency: 'GBP' | 'EUR';
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function TransportBookingModal({
  isOpen,
  onClose,
  service,
}: TransportBookingModalProps) {
  const { t, language } = useSettings();
  const modalRef = useRef<HTMLDivElement>(null);

  // Form state
  const [step, setStep] = useState<BookingStep>('route');
  const [formData, setFormData] = useState<FormData>({
    pickupLocation: '',
    pickupLocationCustom: '',
    dropoffLocation: '',
    dropoffLocationCustom: '',
    pickupDate: '',
    pickupTime: '',
    passengers: 1,
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    flightNumber: '',
    specialRequests: '',
    currency: 'GBP',
  });

  // State
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [bookingResult, setBookingResult] = useState<TransportBooking | null>(null);

  // Calculate price based on passengers
  const pricing = useMemo(() => getPriceForPassengers(formData.passengers), [formData.passengers]);
  const totalPrice = formData.currency === 'GBP' ? pricing.gbp : pricing.eur;
  const currencySymbol = formData.currency === 'GBP' ? '£' : '€';

  // Get today's date for min date
  const today = new Date().toISOString().split('T')[0];

  // Form field updater
  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  // Validation
  const validateStep = (currentStep: BookingStep): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 'route') {
      if (!formData.pickupLocation) {
        newErrors.pickupLocation = t('Please select a pickup location', 'يرجى اختيار موقع الاستلام', 'Veuillez sélectionner un lieu de prise en charge');
      }
      if (formData.pickupLocation === 'custom' && !formData.pickupLocationCustom.trim()) {
        newErrors.pickupLocationCustom = t('Please enter your pickup address', 'يرجى إدخال عنوان الاستلام', 'Veuillez entrer votre adresse de prise en charge');
      }
      if (!formData.dropoffLocation) {
        newErrors.dropoffLocation = t('Please select a dropoff location', 'يرجى اختيار موقع التوصيل', 'Veuillez sélectionner un lieu de dépose');
      }
      if (formData.dropoffLocation === 'custom' && !formData.dropoffLocationCustom.trim()) {
        newErrors.dropoffLocationCustom = t('Please enter your dropoff address', 'يرجى إدخال عنوان التوصيل', 'Veuillez entrer votre adresse de dépose');
      }
      if (!formData.pickupDate) {
        newErrors.pickupDate = t('Please select a date', 'يرجى اختيار تاريخ', 'Veuillez sélectionner une date');
      }
      if (!formData.pickupTime) {
        newErrors.pickupTime = t('Please select a time', 'يرجى اختيار وقت', 'Veuillez sélectionner une heure');
      }
      if (formData.passengers < 1 || formData.passengers > 30) {
        newErrors.passengers = t('Passengers must be between 1 and 30', 'عدد الركاب يجب أن يكون بين 1 و 30', 'Le nombre de passagers doit être entre 1 et 30');
      }
    }

    if (currentStep === 'details') {
      if (formData.customerName.trim().length < 2) {
        newErrors.customerName = t('Name is required (min 2 characters)', 'الاسم مطلوب (حرفان على الأقل)', 'Le nom est requis (2 caractères minimum)');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.customerEmail)) {
        newErrors.customerEmail = t('Valid email is required', 'بريد إلكتروني صحيح مطلوب', 'Un e-mail valide est requis');
      }
      if (!/^[+]?[\d\s()-]{7,20}$/.test(formData.customerPhone.trim())) {
        newErrors.customerPhone = t('Valid phone number is required', 'رقم هاتف صحيح مطلوب', 'Un numéro de téléphone valide est requis');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Navigation
  const goNext = () => {
    if (!validateStep(step)) return;

    const steps: BookingStep[] = ['route', 'details', 'review', 'confirmation'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const goBack = () => {
    const steps: BookingStep[] = ['route', 'details', 'review', 'confirmation'];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  // Get location display name
  const getLocationName = (locationId: string, customValue: string, locations: typeof PICKUP_LOCATIONS): string => {
    if (locationId === 'custom') return customValue;
    const loc = locations.find((l) => l.id === locationId);
    return loc ? (language === 'ar' ? loc.name_ar : loc.name_en) : locationId;
  };

  // Submit booking
  const handleSubmit = async () => {
    if (!validateStep('review')) return;

    setSaving(true);
    try {
      const pickupName = getLocationName(formData.pickupLocation, formData.pickupLocationCustom, PICKUP_LOCATIONS);
      const dropoffName = getLocationName(formData.dropoffLocation, formData.dropoffLocationCustom, DROPOFF_LOCATIONS);

      const bookingData = {
        transport_service_id: service?.id,
        pickup_location: pickupName,
        dropoff_location: dropoffName,
        pickup_date: formData.pickupDate,
        pickup_time: formData.pickupTime,
        passengers: formData.passengers,
        price_gbp: pricing.gbp,
        price_eur: pricing.eur,
        currency_paid: formData.currency,
        total_paid: totalPrice,
        customer_name: formData.customerName.trim(),
        customer_email: formData.customerEmail.trim().toLowerCase(),
        customer_phone: formData.customerPhone.trim(),
        flight_number: formData.flightNumber.trim() || undefined,
        special_requests: formData.specialRequests.trim() || undefined,
        status: 'pending' as const,
      };

      const result = await createTransportBooking(bookingData);
      setBookingResult(result);
      setStep('confirmation');
      toast.success(t('Booking confirmed!', 'تم تأكيد الحجز!', 'Réservation confirmée !'));

      // Send confirmation email (non-blocking)
      try {
        await sendTransportConfirmation({
          customer_name: formData.customerName.trim(),
          customer_email: formData.customerEmail.trim().toLowerCase(),
          booking_reference: result.booking_reference,
          pickup_location: pickupName,
          dropoff_location: dropoffName,
          pickup_date: formData.pickupDate,
          pickup_time: formData.pickupTime,
          passengers: formData.passengers,
          total_price: totalPrice,
          currency: formData.currency,
          flight_number: formData.flightNumber.trim() || undefined,
          special_requests: formData.specialRequests.trim() || undefined,
        });
      } catch {
        // non-critical
      }
    } catch (err: unknown) {
      console.error('Booking error:', err);
      const message = err instanceof Error ? err.message : String(err);
      toast.error(message || t('Booking failed. Please try again.', 'فشل الحجز. يرجى المحاولة مرة أخرى.', 'La réservation a échoué. Veuillez réessayer.'));
    } finally {
      setSaving(false);
    }
  };

  // Copy reference to clipboard
  const copyReference = () => {
    if (bookingResult?.booking_reference) {
      navigator.clipboard.writeText(bookingResult.booking_reference);
      toast.success(t('Reference copied!', 'تم نسخ المرجع!', 'Référence copiée !'));
    }
  };

  // Reset and close
  const handleClose = useCallback(() => {
    setStep('route');
    setFormData({
      pickupLocation: '',
      pickupLocationCustom: '',
      dropoffLocation: '',
      dropoffLocationCustom: '',
      pickupDate: '',
      pickupTime: '',
      passengers: 1,
      customerName: '',
      customerEmail: '',
      customerPhone: '',
      flightNumber: '',
      specialRequests: '',
      currency: 'GBP',
    });
    setErrors({});
    setBookingResult(null);
    onClose();
  }, [onClose]);

  // Focus trap: keep keyboard focus inside the modal while it is open
  useEffect(() => {
    if (!isOpen) return;

    const modal = modalRef.current;
    if (!modal) return;

    const previousFocus = document.activeElement as HTMLElement;

    const focusableSelector =
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    const focusableElements = modal.querySelectorAll(focusableSelector);
    const firstFocusable = focusableElements[0] as HTMLElement;

    firstFocusable?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        return;
      }
      if (e.key !== 'Tab') return;

      // Re-query in case the DOM changed (e.g. step navigation)
      const currentFocusable = modal.querySelectorAll(focusableSelector);
      const first = currentFocusable[0] as HTMLElement;
      const last = currentFocusable[currentFocusable.length - 1] as HTMLElement;

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };

    modal.addEventListener('keydown', handleKeyDown);

    return () => {
      modal.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, handleClose]);

  // Step indicator
  const stepInfo = {
    route: { number: 1, title: t('Route & Schedule', 'المسار والموعد', 'Itinéraire et horaire') },
    details: { number: 2, title: t('Your Details', 'بياناتك', 'Vos coordonnées') },
    review: { number: 3, title: t('Review & Pay', 'المراجعة والدفع', 'Vérifier et payer') },
    confirmation: { number: 4, title: t('Confirmed', 'تم التأكيد', 'Confirmé') },
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-4 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:max-w-2xl sm:w-full bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#FF5533] to-[#e84a2a] px-6 py-4 flex-shrink-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <Car className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {t('Book Airport Transfer', 'حجز نقل المطار', "Réserver un transfert aéroport")}
                    </h2>
                    <p className="text-sm text-white/80">
                      {t('Agadir Airport - Hotels', 'مطار أغادير - الفنادق', 'Aéroport d\'Agadir - Hôtels')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleClose}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Step Indicator */}
              {step !== 'confirmation' && (
                <div className="mt-4 flex items-center justify-between">
                  {(['route', 'details', 'review'] as BookingStep[]).map((s, idx) => (
                    <div key={s} className="flex items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                          step === s
                            ? 'bg-white text-[#FF5533]'
                            : stepInfo[s].number < stepInfo[step].number
                            ? 'bg-white/30 text-white'
                            : 'bg-white/10 text-white/50'
                        }`}
                      >
                        {stepInfo[s].number < stepInfo[step].number ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          stepInfo[s].number
                        )}
                      </div>
                      <span
                        className={`ml-2 text-xs font-medium hidden sm:inline ${
                          step === s ? 'text-white' : 'text-white/60'
                        }`}
                      >
                        {stepInfo[s].title}
                      </span>
                      {idx < 2 && (
                        <div className="w-8 sm:w-12 h-px bg-white/30 mx-2 sm:mx-3" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              <AnimatePresence mode="wait">
                {/* ─── Step 1: Route & Schedule ─── */}
                {step === 'route' && (
                  <motion.div
                    key="route"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-5"
                  >
                    {/* Pickup Location */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline mr-1 text-[#FF5533]" />
                        {t('Pickup Location', 'موقع الاستلام', 'Lieu de prise en charge')} *
                      </label>
                      <select
                        value={formData.pickupLocation}
                        onChange={(e) => updateField('pickupLocation', e.target.value)}
                        className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                          errors.pickupLocation ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      >
                        <option value="">{t('Select pickup location...', 'اختر موقع الاستلام...', 'Sélectionner le lieu de prise en charge...')}</option>
                        {PICKUP_LOCATIONS.map((loc) => (
                          <option key={loc.id} value={loc.id}>
                            {language === 'ar' ? loc.name_ar : loc.name_en}
                          </option>
                        ))}
                        <option value="custom">{t('Other (specify below)', 'أخرى (حدد أدناه)', 'Autre (préciser ci-dessous)')}</option>
                      </select>
                      {formData.pickupLocation === 'custom' && (
                        <input
                          type="text"
                          value={formData.pickupLocationCustom}
                          onChange={(e) => updateField('pickupLocationCustom', e.target.value)}
                          placeholder={t('Enter pickup address/hotel name', 'أدخل عنوان الاستلام/اسم الفندق', "Entrez l'adresse de prise en charge/nom de l'hôtel")}
                          className={`mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                            errors.pickupLocationCustom ? 'border-red-400 bg-red-50' : 'border-gray-300'
                          }`}
                        />
                      )}
                      {(errors.pickupLocation || errors.pickupLocationCustom) && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.pickupLocation || errors.pickupLocationCustom}
                        </p>
                      )}
                    </div>

                    {/* Dropoff Location */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <MapPin className="w-4 h-4 inline mr-1 text-green-600" />
                        {t('Dropoff Location', 'موقع التوصيل', 'Lieu de dépose')} *
                      </label>
                      <select
                        value={formData.dropoffLocation}
                        onChange={(e) => updateField('dropoffLocation', e.target.value)}
                        className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                          errors.dropoffLocation ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      >
                        <option value="">{t('Select dropoff location...', 'اختر موقع التوصيل...', 'Sélectionner le lieu de dépose...')}</option>
                        {DROPOFF_LOCATIONS.map((loc) => (
                          <option key={loc.id} value={loc.id}>
                            {language === 'ar' ? loc.name_ar : loc.name_en}
                          </option>
                        ))}
                        <option value="custom">{t('Other (specify below)', 'أخرى (حدد أدناه)', 'Autre (préciser ci-dessous)')}</option>
                      </select>
                      {formData.dropoffLocation === 'custom' && (
                        <input
                          type="text"
                          value={formData.dropoffLocationCustom}
                          onChange={(e) => updateField('dropoffLocationCustom', e.target.value)}
                          placeholder={t('Enter dropoff address/hotel name', 'أدخل عنوان التوصيل/اسم الفندق', "Entrez l'adresse de dépose/nom de l'hôtel")}
                          className={`mt-2 w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                            errors.dropoffLocationCustom ? 'border-red-400 bg-red-50' : 'border-gray-300'
                          }`}
                        />
                      )}
                      {(errors.dropoffLocation || errors.dropoffLocationCustom) && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.dropoffLocation || errors.dropoffLocationCustom}
                        </p>
                      )}
                    </div>

                    {/* Date & Time */}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Calendar className="w-4 h-4 inline mr-1" />
                          {t('Date', 'التاريخ', 'Date')} *
                        </label>
                        <input
                          type="date"
                          value={formData.pickupDate}
                          min={today}
                          onChange={(e) => updateField('pickupDate', e.target.value)}
                          className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                            errors.pickupDate ? 'border-red-400 bg-red-50' : 'border-gray-300'
                          }`}
                        />
                        {errors.pickupDate && (
                          <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.pickupDate}
                          </p>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Clock className="w-4 h-4 inline mr-1" />
                          {t('Time', 'الوقت', 'Heure')} *
                        </label>
                        <input
                          type="time"
                          value={formData.pickupTime}
                          onChange={(e) => updateField('pickupTime', e.target.value)}
                          className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                            errors.pickupTime ? 'border-red-400 bg-red-50' : 'border-gray-300'
                          }`}
                        />
                        {errors.pickupTime && (
                          <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            {errors.pickupTime}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Passengers */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Users className="w-4 h-4 inline mr-1" />
                        {t('Number of Passengers', 'عدد الركاب', 'Nombre de passagers')} *
                      </label>
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => updateField('passengers', Math.max(1, formData.passengers - 1))}
                          disabled={formData.passengers <= 1}
                          className="w-12 h-12 rounded-xl border-2 border-gray-200 text-gray-600 font-bold flex items-center justify-center hover:border-[#FF5533] hover:text-[#FF5533] disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xl"
                        >
                          -
                        </button>
                        <div className="flex-1 text-center">
                          <span className="text-3xl font-bold text-gray-900">
                            {formData.passengers}
                          </span>
                          <span className="block text-sm text-gray-500">
                            {formData.passengers === 1
                              ? t('passenger', 'راكب', 'passager')
                              : t('passengers', 'ركاب', 'passagers')}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateField('passengers', Math.min(30, formData.passengers + 1))}
                          disabled={formData.passengers >= 30}
                          className="w-12 h-12 rounded-xl border-2 border-gray-200 text-gray-600 font-bold flex items-center justify-center hover:border-[#FF5533] hover:text-[#FF5533] disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xl"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-center">
                        {t('Maximum 30 passengers', 'الحد الأقصى 30 راكب', 'Maximum 30 passagers')}
                      </p>
                    </div>

                    {/* Price Display */}
                    <div className="bg-gradient-to-r from-[#FF5533]/10 to-[#e84a2a]/10 rounded-xl p-4 border border-[#FF5533]/20">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">
                            {t('Transfer Price', 'سعر النقل', 'Prix du transfert')}
                          </p>
                          <p className="text-xs text-gray-500">
                            ~35 KM | ~30 {t('min', 'دقيقة', 'min')}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-[#FF5533]">
                            £{pricing.gbp} / €{pricing.eur}
                          </p>
                          <p className="text-xs text-gray-500">
                            {t('for', 'لـ', 'pour')} {formData.passengers} {formData.passengers === 1 ? t('person', 'شخص', 'personne') : t('people', 'أشخاص', 'personnes')}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* ─── Step 2: Customer Details ─── */}
                {step === 'details' && (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-5"
                  >
                    {/* Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <User className="w-4 h-4 inline mr-1" />
                        {t('Full Name', 'الاسم الكامل', 'Nom complet')} *
                      </label>
                      <input
                        type="text"
                        value={formData.customerName}
                        onChange={(e) => updateField('customerName', e.target.value)}
                        placeholder={t('Enter your full name', 'أدخل اسمك الكامل', 'Entrez votre nom complet')}
                        className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                          errors.customerName ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                      {errors.customerName && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.customerName}
                        </p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Mail className="w-4 h-4 inline mr-1" />
                        {t('Email Address', 'البريد الإلكتروني', 'Adresse e-mail')} *
                      </label>
                      <input
                        type="email"
                        value={formData.customerEmail}
                        onChange={(e) => updateField('customerEmail', e.target.value)}
                        placeholder="your@email.com"
                        className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                          errors.customerEmail ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                      {errors.customerEmail && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.customerEmail}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Phone className="w-4 h-4 inline mr-1" />
                        {t('Phone Number', 'رقم الهاتف', 'Numéro de téléphone')} *
                      </label>
                      <input
                        type="tel"
                        value={formData.customerPhone}
                        onChange={(e) => updateField('customerPhone', e.target.value)}
                        placeholder="+44 7XXX XXXXXX"
                        className={`w-full border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors ${
                          errors.customerPhone ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                      {errors.customerPhone && (
                        <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {errors.customerPhone}
                        </p>
                      )}
                    </div>

                    {/* Flight Number (optional) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Plane className="w-4 h-4 inline mr-1" />
                        {t('Flight Number', 'رقم الرحلة', 'Numéro de vol')}{' '}
                        <span className="text-gray-400 font-normal">
                          ({t('optional', 'اختياري', 'facultatif')})
                        </span>
                      </label>
                      <input
                        type="text"
                        value={formData.flightNumber}
                        onChange={(e) => updateField('flightNumber', e.target.value)}
                        placeholder="e.g., BA123"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {t('We track your flight for delays', 'نتتبع رحلتك لمعرفة أي تأخير', 'Nous suivons votre vol en cas de retard')}
                      </p>
                    </div>

                    {/* Special Requests (optional) */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <FileText className="w-4 h-4 inline mr-1" />
                        {t('Special Requests', 'طلبات خاصة', 'Demandes spéciales')}{' '}
                        <span className="text-gray-400 font-normal">
                          ({t('optional', 'اختياري', 'facultatif')})
                        </span>
                      </label>
                      <textarea
                        value={formData.specialRequests}
                        onChange={(e) => updateField('specialRequests', e.target.value)}
                        rows={3}
                        placeholder={t(
                          'Child seats, extra luggage, wheelchair access, etc.',
                          'مقاعد أطفال، أمتعة إضافية، وصول كرسي متحرك، إلخ.',
                          'Sièges enfants, bagages supplémentaires, accès fauteuil roulant, etc.'
                        )}
                        className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 focus:border-[#FF5533] transition-colors resize-none"
                      />
                    </div>
                  </motion.div>
                )}

                {/* ─── Step 3: Review & Pay ─── */}
                {step === 'review' && (
                  <motion.div
                    key="review"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-5"
                  >
                    {/* Booking Summary */}
                    <div className="bg-gray-50 rounded-xl p-5 space-y-4">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <Car className="w-5 h-5 text-[#FF5533]" />
                        {t('Booking Summary', 'ملخص الحجز', 'Résumé de la réservation')}
                      </h3>

                      <div className="space-y-3 text-sm">
                        {/* Route */}
                        <div className="flex items-start gap-3">
                          <MapPin className="w-4 h-4 text-[#FF5533] mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-gray-600">{t('From', 'من', 'De')}</p>
                            <p className="font-medium text-gray-900">
                              {getLocationName(formData.pickupLocation, formData.pickupLocationCustom, PICKUP_LOCATIONS)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <MapPin className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="text-gray-600">{t('To', 'إلى', 'Vers')}</p>
                            <p className="font-medium text-gray-900">
                              {getLocationName(formData.dropoffLocation, formData.dropoffLocationCustom, DROPOFF_LOCATIONS)}
                            </p>
                          </div>
                        </div>

                        {/* Date & Time */}
                        <div className="flex items-center gap-3">
                          <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <div>
                            <span className="font-medium text-gray-900">
                              {new Date(formData.pickupDate).toLocaleDateString(
                                language === 'ar' ? 'ar-MA' : 'en-GB',
                                { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
                              )}
                            </span>
                            <span className="text-gray-500 mx-2">|</span>
                            <span className="font-medium text-gray-900">{formData.pickupTime}</span>
                          </div>
                        </div>

                        {/* Passengers */}
                        <div className="flex items-center gap-3">
                          <Users className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="font-medium text-gray-900">
                            {formData.passengers} {formData.passengers === 1 ? t('passenger', 'راكب', 'passager') : t('passengers', 'ركاب', 'passagers')}
                          </span>
                        </div>

                        {/* Flight */}
                        {formData.flightNumber && (
                          <div className="flex items-center gap-3">
                            <Plane className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <span className="font-medium text-gray-900">{formData.flightNumber}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-xl p-5 space-y-3">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <User className="w-5 h-5 text-[#FF5533]" />
                        {t('Contact Details', 'بيانات الاتصال', 'Coordonnées')}
                      </h3>
                      <div className="text-sm space-y-2">
                        <p className="font-medium text-gray-900">{formData.customerName}</p>
                        <p className="text-gray-600">{formData.customerEmail}</p>
                        <p className="text-gray-600">{formData.customerPhone}</p>
                      </div>
                    </div>

                    {/* Currency Selection */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <CreditCard className="w-4 h-4 inline mr-1" />
                        {t('Payment Currency', 'عملة الدفع', 'Devise de paiement')}
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => updateField('currency', 'GBP')}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            formData.currency === 'GBP'
                              ? 'border-[#FF5533] bg-[#FF5533]/5'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="text-2xl font-bold text-gray-900">£{pricing.gbp}</div>
                          <div className="text-sm text-gray-500">GBP</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateField('currency', 'EUR')}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            formData.currency === 'EUR'
                              ? 'border-[#FF5533] bg-[#FF5533]/5'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <div className="text-2xl font-bold text-gray-900">€{pricing.eur}</div>
                          <div className="text-sm text-gray-500">EUR</div>
                        </button>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="bg-[#FF5533] text-white rounded-xl p-5">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-white/80 text-sm">{t('Total Amount', 'المبلغ الإجمالي', 'Montant total')}</p>
                          <p className="text-xs text-white/60">{t('Pay on arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée')}</p>
                        </div>
                        <div className="text-3xl font-bold">
                          {currencySymbol}{totalPrice}
                        </div>
                      </div>
                    </div>

                    {/* Terms */}
                    <p className="text-xs text-gray-500 text-center">
                      {t(
                        'By confirming, you agree to our terms of service. Free cancellation up to 24 hours before pickup.',
                        'بتأكيد الحجز، أنت توافق على شروط الخدمة. إلغاء مجاني حتى 24 ساعة قبل موعد الاستلام.',
                        'En confirmant, vous acceptez nos conditions de service. Annulation gratuite jusqu\'à 24 heures avant la prise en charge.'
                      )}
                    </p>
                  </motion.div>
                )}

                {/* ─── Step 4: Confirmation ─── */}
                {step === 'confirmation' && bookingResult && (
                  <motion.div
                    key="confirmation"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-6"
                  >
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle2 className="w-10 h-10 text-green-600" />
                    </div>

                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      {t('Booking Confirmed!', 'تم تأكيد الحجز!', 'Réservation confirmée !')}
                    </h3>
                    <p className="text-gray-500 mb-6">
                      {t(
                        'Your transfer has been booked successfully. A confirmation email has been sent.',
                        'تم حجز النقل بنجاح. تم إرسال بريد إلكتروني للتأكيد.',
                        'Votre transfert a été réservé avec succès. Un e-mail de confirmation a été envoyé.'
                      )}
                    </p>

                    {/* Booking Reference */}
                    <div className="bg-gray-100 rounded-xl p-4 inline-flex items-center gap-3 mb-6">
                      <div>
                        <p className="text-xs text-gray-500 uppercase tracking-wide">
                          {t('Booking Reference', 'مرجع الحجز', 'Référence de réservation')}
                        </p>
                        <p className="text-xl font-mono font-bold text-gray-900">
                          {bookingResult.booking_reference}
                        </p>
                      </div>
                      <button
                        onClick={copyReference}
                        className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                        title={t('Copy reference', 'نسخ المرجع', 'Copier la référence')}
                      >
                        <Copy className="w-5 h-5 text-gray-500" />
                      </button>
                    </div>

                    {/* Summary */}
                    <div className="bg-gray-50 rounded-xl p-4 text-left mb-6">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">{t('Date', 'التاريخ', 'Date')}</p>
                          <p className="font-medium text-gray-900">
                            {new Date(formData.pickupDate).toLocaleDateString(
                              language === 'ar' ? 'ar-MA' : 'en-GB',
                              { day: 'numeric', month: 'short', year: 'numeric' }
                            )}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-500">{t('Time', 'الوقت', 'Heure')}</p>
                          <p className="font-medium text-gray-900">{formData.pickupTime}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">{t('Passengers', 'الركاب', 'Passagers')}</p>
                          <p className="font-medium text-gray-900">{formData.passengers}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">{t('Total', 'المجموع', 'Total')}</p>
                          <p className="font-bold text-[#FF5533]">{currencySymbol}{totalPrice}</p>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleClose}
                      className="w-full bg-[#FF5533] hover:bg-[#e84a2a] text-white px-6 py-3.5 rounded-xl font-semibold transition-colors"
                    >
                      {t('Done', 'تم', 'Terminé')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Footer - Navigation Buttons */}
            {step !== 'confirmation' && (
              <div className="border-t border-gray-100 px-6 py-4 bg-gray-50 flex-shrink-0">
                <div className="flex items-center justify-between gap-4">
                  {step !== 'route' ? (
                    <button
                      onClick={goBack}
                      className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      {t('Back', 'رجوع', 'Retour')}
                    </button>
                  ) : (
                    <div />
                  )}

                  {step === 'review' ? (
                    <button
                      onClick={handleSubmit}
                      disabled={saving}
                      className="flex items-center justify-center gap-2 bg-[#FF5533] hover:bg-[#e84a2a] text-white px-8 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-[#FF5533]/20 disabled:opacity-50"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          {t('Processing...', 'جاري المعالجة...', 'Traitement en cours...')}
                        </>
                      ) : (
                        <>
                          {t('Confirm Booking', 'تأكيد الحجز', 'Confirmer la réservation')}
                          <Check className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      onClick={goNext}
                      className="flex items-center gap-2 bg-[#FF5533] hover:bg-[#e84a2a] text-white px-8 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-[#FF5533]/20"
                    >
                      {t('Continue', 'متابعة', 'Continuer')}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
