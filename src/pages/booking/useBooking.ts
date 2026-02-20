import { useState, useEffect, useMemo, useCallback } from 'react';
import { getTourBySlug, createBooking, validateCoupon, recordCouponUsage } from '../../lib/supabase';
import { sendBookingConfirmation } from '../../lib/emailService';
import { sanitizeText, sanitizeEmail, sanitizePhone } from '../../lib/sanitize';
import type { Tour, Coupon } from '../../types';

interface UseBookingOptions {
  slug: string | undefined;
  t: (en: string, ar: string, fr?: string) => string;
  language: string;
  formatPrice: (amount: number) => string;
  currency: string;
}

export function useBooking({ slug, t, language, currency }: UseBookingOptions) {
  // --------------- Data loading ---------------
  const [tour, setTour] = useState<Tour | null>(null);
  const [loading, setLoading] = useState(true);

  // --------------- Step tracking ---------------
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  // --------------- Step 1: Tour details ---------------
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [specialRequests, setSpecialRequests] = useState('');

  // --------------- Step 2: Customer info ---------------
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [hotelPickup, setHotelPickup] = useState(false);
  const [hotelName, setHotelName] = useState('');
  const [hotelAddress, setHotelAddress] = useState('');
  const [roomNumber, setRoomNumber] = useState('');

  // --------------- Validation ---------------
  const [errors, setErrors] = useState<Record<string, string>>({});

  // --------------- Step 3: Coupon ---------------
  const [couponCode, setCouponCode] = useState('');
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  // --------------- Step 4 & 5: Payment & Confirmation ---------------
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'cash'>('paypal');
  const [bookingId, setBookingId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  // --------------- Load tour ---------------
  useEffect(() => {
    let cancelled = false;

    async function loadTour() {
      setLoading(true);
      try {
        if (!slug) return;
        const found = await getTourBySlug(slug);
        if (!cancelled && found) setTour(found);
      } catch {
        // ignore
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadTour();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  // --------------- Price calculation ---------------
  const subtotal = useMemo(() => {
    if (!tour) return 0;
    return adults * tour.price + children * tour.price * 0.5;
  }, [tour, adults, children]);

  const discount = useMemo(() => {
    if (!coupon) return 0;
    if (coupon.type === 'percentage') {
      const d = subtotal * (coupon.value / 100);
      return coupon.max_discount ? Math.min(d, coupon.max_discount) : d;
    }
    return coupon.value;
  }, [coupon, subtotal]);

  const totalPrice = Math.max(0, subtotal - discount);

  const title = tour ? (language === 'ar' ? tour.title_ar : tour.title_en) : '';
  const cityName = tour?.city
    ? language === 'ar'
      ? tour.city.name_ar
      : tour.city.name_en
    : '';

  // --------------- Navigation helpers ---------------
  const goToStep = useCallback((newStep: number) => {
    setDirection(newStep > step ? 1 : -1);
    setStep(newStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  // --------------- Validation ---------------
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const isValidPhone = /^[+]?[\d\s()-]{7,20}$/.test(phone.trim());

  const validateStep1 = useCallback(() => {
    const errs: Record<string, string> = {};
    if (!date) errs.date = t('Please select a date', 'يرجى اختيار تاريخ');
    if (!timeSlot) errs.timeSlot = t('Please select a time', 'يرجى اختيار وقت');
    if (adults < 1) errs.adults = t('At least 1 adult required', 'يجب على الأقل شخص بالغ واحد');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [date, timeSlot, adults, t]);

  const validateStep2 = useCallback(() => {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = t('Name is required (min 2 characters)', 'الاسم مطلوب (على الأقل حرفين)');
    if (!isValidEmail) errs.email = t('Valid email is required', 'بريد إلكتروني صحيح مطلوب');
    if (!isValidPhone) errs.phone = t('Valid phone number is required', 'رقم هاتف صحيح مطلوب');
    if (hotelPickup && hotelName.trim().length < 2) errs.hotelName = t('Hotel name is required for pickup', 'اسم الفندق مطلوب للتوصيل');
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }, [name, isValidEmail, isValidPhone, hotelPickup, hotelName, t]);

  // --------------- Coupon ---------------
  const handleValidateCoupon = useCallback(async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponMessage('');
    setCoupon(null);
    try {
      const cleanCoupon = sanitizeText(couponCode.trim());
      const result = await validateCoupon(cleanCoupon, subtotal, tour?.id);
      if (result.valid && result.coupon) {
        setCoupon(result.coupon);
        setCouponMessage(t('Coupon applied successfully!', 'تم تطبيق القسيمة بنجاح!'));
      } else {
        setCouponMessage(result.error || t('Invalid coupon', 'قسيمة غير صالحة'));
      }
    } catch {
      setCouponMessage(t('Error validating coupon', 'خطأ في التحقق من القسيمة'));
    } finally {
      setCouponLoading(false);
    }
  }, [couponCode, tour?.id, subtotal, t]);

  const handleRemoveCoupon = useCallback(() => {
    setCoupon(null);
    setCouponCode('');
    setCouponMessage('');
  }, []);

  // --------------- Build booking payload ---------------
  const buildBookingPayload = useCallback((payMethod: 'paypal' | 'cash', paymentId?: string) => {
    if (!tour) return null;

    const cleanName = sanitizeText(name);
    const cleanEmail = sanitizeEmail(email);
    const cleanPhone = sanitizePhone(phone);

    if (!cleanName || !cleanEmail || !cleanPhone) return null;

    const payload: Record<string, unknown> = {
      tour_id: tour.id,
      customer_name: cleanName,
      customer_email: cleanEmail,
      customer_phone: cleanPhone,
      date,
      time_slot: timeSlot,
      adults,
      children,
      total_price: totalPrice,
      currency: currency || 'USD',
      status: 'pending',
      payment_status: 'pending',
      payment_method: payMethod,
      payment_id: paymentId ?? undefined,
      coupon_code: coupon?.code || undefined,
      discount_amount: discount,
      special_requests: [
        specialRequests.trim(),
        hotelPickup
          ? [
              'Hotel pickup',
              hotelName.trim() && `Hotel: ${sanitizeText(hotelName)}`,
              hotelAddress.trim() && sanitizeText(hotelAddress),
              roomNumber.trim() && `Room: ${sanitizeText(roomNumber)}`,
            ]
              .filter(Boolean)
              .join(' | ')
          : '',
      ]
        .filter(Boolean)
        .join(' | ') || undefined,
    };

    return { payload, cleanName, cleanEmail, cleanPhone };
  }, [tour, name, email, phone, date, timeSlot, adults, children, totalPrice, currency, coupon, discount, specialRequests, hotelPickup, hotelName, hotelAddress, roomNumber]);

  // --------------- Submit booking ---------------
  const submitBooking = useCallback(async (payMethod: 'paypal' | 'cash', paymentId?: string) => {
    if (!tour || submitting) return;
    setSubmitting(true);
    setPaymentError('');

    const built = buildBookingPayload(payMethod, paymentId);
    if (!built) {
      setSubmitting(false);
      setPaymentError(t('Invalid customer information.', 'معلومات العميل غير صالحة.'));
      return;
    }

    const { payload, cleanName, cleanEmail, cleanPhone } = built;

    try {
      const booking = await createBooking(payload as Parameters<typeof createBooking>[0]);
      setBookingId(booking.id);

      // Record coupon usage
      if (coupon) {
        try {
          await recordCouponUsage(coupon.id);
        } catch {
          // non-critical
        }
      }

      // Send confirmation email
      try {
        await sendBookingConfirmation({
          customer_name: cleanName,
          customer_email: cleanEmail,
          customer_phone: cleanPhone,
          tour_name: title,
          date,
          time_slot: timeSlot,
          adults,
          children,
          total_price: totalPrice,
          currency: currency || 'USD',
          booking_id: booking.id,
          payment_status: payMethod === 'paypal' ? 'paid' : 'pending',
          special_requests: specialRequests || undefined,
          coupon_code: coupon?.code || undefined,
          discount_amount: discount || undefined,
        });
      } catch {
        // non-critical
      }

      goToStep(5);
    } catch (err) {
      console.error('Booking creation failed:', err);
      setPaymentError(
        t(
          'There was an error creating your booking. Please try again.',
          'حدث خطأ أثناء إنشاء حجزك. يرجى المحاولة مرة أخرى.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }, [tour, submitting, buildBookingPayload, coupon, title, date, timeSlot, adults, children, totalPrice, currency, specialRequests, discount, goToStep, t]);

  // --------------- Payment handlers ---------------
  const handlePaymentSuccess = useCallback(async (paymentId: string) => {
    await submitBooking('paypal', paymentId);
  }, [submitBooking]);

  const handleCashPayment = useCallback(async () => {
    await submitBooking('cash');
  }, [submitBooking]);

  // --------------- Booking reference ---------------
  const bookingRef = useMemo(() => {
    if (!bookingId) return '';
    return bookingId.slice(0, 8).toUpperCase();
  }, [bookingId]);

  return {
    // Data
    tour, loading,
    // Step
    step, direction, goToStep,
    // Step 1: Tour details
    date, setDate, timeSlot, setTimeSlot,
    adults, setAdults, children, setChildren,
    specialRequests, setSpecialRequests,
    // Step 2: Customer info
    name, setName, email, setEmail, phone, setPhone,
    hotelPickup, setHotelPickup,
    hotelName, setHotelName, hotelAddress, setHotelAddress,
    roomNumber, setRoomNumber,
    // Validation
    errors, setErrors, validateStep1, validateStep2,
    // Step 3: Coupon
    couponCode, setCouponCode, coupon, couponMessage,
    couponLoading, handleValidateCoupon, handleRemoveCoupon,
    // Step 4: Payment
    paymentMethod, setPaymentMethod,
    submitting, paymentError, setPaymentError,
    handlePaymentSuccess, handleCashPayment,
    // Computed
    title, cityName, subtotal, discount, totalPrice, bookingRef,
  };
}
