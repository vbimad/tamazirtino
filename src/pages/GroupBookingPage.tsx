import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import {
  Home,
  ChevronRight,
  Users,
  Ticket,
  Percent,
  UserCheck,
  Route,
  Calendar,
  Mail,
  Phone,
  Building2,
  User,
  MessageSquare,
  DollarSign,
  MapPin,
  Info,
  CreditCard,
  Check,
  CheckCircle,
  Loader2,
  Shield,
  Banknote,
} from 'lucide-react';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { useSettings } from '../contexts/SettingsContext';
import { Navigation } from '../components/Navigation';
import SEO from '../components/SEO';
import { Footer } from '../components/Footer';
import { getTours } from '../lib/supabase';
import { createGroupBooking } from '../lib/supabase';
import { PAYPAL_CLIENT_ID, isPayPalConfigured } from './booking/constants';
import type { Tour, BudgetRange } from '../types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function getDiscountPercent(people: number): number {
  if (people >= 50) return 20;
  if (people >= 20) return 15;
  if (people >= 10) return 10;
  return 0;
}

function getDiscountLabel(people: number): string {
  if (people >= 50) return '20%';
  if (people >= 20) return '15%';
  if (people >= 10) return '10%';
  return '0%';
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function GroupBookingPage() {
  const { t, dir, formatPrice, language, settings } = useSettings();

  // Tours list for dropdown
  const [tours, setTours] = useState<Tour[]>([]);
  const [toursLoading, setToursLoading] = useState(true);

  // Form state
  const [groupName, setGroupName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [numberOfPeople, setNumberOfPeople] = useState(10);
  const [preferredTourId, setPreferredTourId] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [budgetRange, setBudgetRange] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Payment state
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'paypal' | 'cash'>('paypal');
  const [paymentError, setPaymentError] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [paidMethod, setPaidMethod] = useState<'paypal' | 'cash'>('cash');

  // Load tours
  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getTours({ active: true });
        if (!cancelled) setTours(data);
      } catch {
        // Fallback — tours list remains empty
      } finally {
        if (!cancelled) setToursLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Selected tour for pricing calculation
  const selectedTour = useMemo(
    () => tours.find((t) => t.id === preferredTourId),
    [tours, preferredTourId],
  );

  const basePrice = selectedTour?.price ?? 0;
  const discount = getDiscountPercent(numberOfPeople);
  const discountedPrice = basePrice * (1 - discount / 100);
  const estimatedTotal = discountedPrice * numberOfPeople;

  // Minimum date = tomorrow
  const minDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  // Validate form and proceed to payment
  function handleProceedToPayment(e: React.FormEvent) {
    e.preventDefault();

    if (!groupName.trim() || groupName.trim().length < 2) {
      toast.error(t('Please enter a valid group name (at least 2 characters)', 'يرجى إدخال اسم مجموعة صحيح (حرفين على الأقل)', 'Veuillez entrer un nom de groupe valide (au moins 2 caractères)'));
      return;
    }
    if (!contactPerson.trim() || contactPerson.trim().length < 2) {
      toast.error(t('Please enter a valid contact person name', 'يرجى إدخال اسم شخص مسؤول صحيح', 'Veuillez entrer un nom de personne de contact valide'));
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error(t('Please enter a valid email address', 'يرجى إدخال بريد إلكتروني صحيح', 'Veuillez entrer une adresse e-mail valide'));
      return;
    }
    if (!phone.trim() || phone.trim().replace(/[\s\-()]/g, '').length < 8) {
      toast.error(t('Please enter a valid phone number', 'يرجى إدخال رقم هاتف صحيح', 'Veuillez entrer un numéro de téléphone valide'));
      return;
    }
    if (numberOfPeople < 10) {
      toast.error(t('Minimum group size is 10 people', 'الحد الأدنى لحجم المجموعة هو 10 أشخاص', 'La taille minimale du groupe est de 10 personnes'));
      return;
    }
    if (!preferredDate) {
      toast.error(t('Please select a preferred date', 'يرجى اختيار تاريخ مفضل', 'Veuillez sélectionner une date préférée'));
      return;
    }
    if (!preferredTourId || !selectedTour) {
      toast.error(t('Please select a tour to proceed with payment', 'يرجى اختيار جولة للمتابعة بالدفع', 'Veuillez sélectionner un circuit pour procéder au paiement'));
      return;
    }
    if (estimatedTotal <= 0) {
      toast.error(t('Invalid total amount', 'المبلغ الإجمالي غير صالح', 'Montant total invalide'));
      return;
    }
    setShowPayment(true);
    setPaymentError('');
    // Scroll to payment section
    setTimeout(() => {
      document.getElementById('payment-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  // Create booking in DB
  async function submitGroupBookingWithPayment(payMethod: 'paypal' | 'cash', paymentId?: string) {
    if (submitting) return;
    setSubmitting(true);
    setPaymentError('');

    try {
      const paymentInfo = [
        `Payment: ${payMethod === 'paypal' ? 'PayPal' : 'Cash on Arrival'}`,
        paymentId ? `PayPal ID: ${paymentId}` : '',
        `Total: ${estimatedTotal.toFixed(2)} ${settings.currency || 'USD'}`,
        `Discount: ${discount}%`,
      ].filter(Boolean).join(' | ');

      const allRequests = [specialRequests.trim(), paymentInfo].filter(Boolean).join(' || ');

      const booking = await createGroupBooking({
        group_name: groupName.trim(),
        contact_person: contactPerson.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        number_of_people: numberOfPeople,
        preferred_tour_id: preferredTourId || undefined,
        preferred_date: preferredDate,
        special_requests: allRequests || undefined,
        budget_range: (budgetRange as BudgetRange) || undefined,
        status: payMethod === 'paypal' ? 'confirmed' : 'pending',
        // Payment fields (will be saved if DB columns exist, ignored otherwise)
        total_price: estimatedTotal,
        currency: (settings.currency as string) || 'USD',
        payment_method: payMethod,
        payment_status: payMethod === 'paypal' ? 'paid' : 'pending',
        payment_id: paymentId,
        discount_percent: discount,
        discount_amount: basePrice * numberOfPeople - estimatedTotal,
      });

      setBookingRef(booking.id?.slice(0, 8).toUpperCase() || 'GRP' + Date.now().toString(36).toUpperCase());
      setPaidMethod(payMethod);
      setSubmitted(true);
      toast.success(
        payMethod === 'paypal'
          ? t('Payment successful! Booking confirmed.', 'تم الدفع بنجاح! تم تأكيد الحجز.', 'Paiement réussi ! Réservation confirmée.')
          : t('Booking confirmed! Pay on arrival.', 'تم تأكيد الحجز! الدفع عند الوصول.', 'Réservation confirmée ! Paiement à l\'arrivée.')
      );
    } catch (error) {
      console.error('Group booking error:', error);
      setPaymentError(t('Failed to create booking. Please try again.', 'فشل إنشاء الحجز. حاول مرة أخرى.', 'Échec de la création de la réservation. Veuillez réessayer.'));
      toast.error(t('Failed to create booking.', 'فشل إنشاء الحجز.', 'Échec de la création de la réservation.'));
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePaymentSuccess(paymentId: string) {
    await submitGroupBookingWithPayment('paypal', paymentId);
  }

  async function handleCashPayment() {
    await submitGroupBookingWithPayment('cash');
  }

  const benefits = [
    {
      icon: Percent,
      title: t('Discounted Rates', 'أسعار مخفضة', 'Tarifs réduits'),
      description: t(
        'Enjoy special group pricing for 10+ people with up to 20% off per person.',
        'استمتع بأسعار جماعية خاصة لأكثر من 10 أشخاص مع خصم يصل إلى 20٪ للشخص.',
        'Profitez de tarifs de groupe spéciaux pour plus de 10 personnes avec jusqu\'à 20% de réduction par personne.',
      ),
    },
    {
      icon: UserCheck,
      title: t('Dedicated Guide', 'مرشد مخصص', 'Guide dédié'),
      description: t(
        'A professional, multilingual guide exclusively for your group throughout the tour.',
        'مرشد محترف ومتعدد اللغات حصريًا لمجموعتك طوال الجولة.',
        'Un guide professionnel et multilingue exclusivement pour votre groupe tout au long du circuit.',
      ),
    },
    {
      icon: Route,
      title: t('Customizable Itinerary', 'مسار رحلة قابل للتخصيص', 'Itinéraire personnalisable'),
      description: t(
        'Tailor the tour schedule, stops, and activities to match your group\'s interests.',
        'قم بتخصيص جدول الرحلة والمحطات والأنشطة لتتناسب مع اهتمامات مجموعتك.',
        'Adaptez le programme, les arrêts et les activités aux intérêts de votre groupe.',
      ),
    },
  ];

  const budgetOptions = [
    { value: 'under_500', label: t('Under $500', 'أقل من 500$', 'Moins de 500$') },
    { value: '500_1000', label: '$500 - $1,000' },
    { value: '1000_2000', label: '$1,000 - $2,000' },
    { value: '2000_plus', label: t('$2,000+', '2,000$+', '2 000$+') },
  ];

  if (submitted) {
    const tourTitle = selectedTour
      ? (language === 'ar' ? selectedTour.title_ar : selectedTour.title_en)
      : '';

    return (
      <div className="min-h-screen bg-gray-50 flex flex-col" dir={dir}>
        <Navigation />
        <SEO
          title={t('Booking Confirmed | Tamazirtino', 'تم تأكيد الحجز | تمازيرتينو', 'Réservation confirmée | Tamazirtino')}
          description={t('Your group booking has been confirmed.', 'تم تأكيد حجزك الجماعي.', 'Votre réservation de groupe a été confirmée.')}
        />
        <div className="flex-1 flex items-center justify-center px-4 py-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl shadow-xl p-8 sm:p-12 max-w-lg w-full text-center"
          >
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              {paidMethod === 'paypal'
                ? t('Payment Successful!', 'تم الدفع بنجاح!', 'Paiement réussi !')
                : t('Booking Confirmed!', 'تم تأكيد الحجز!', 'Réservation confirmée !')}
            </h2>

            {/* Booking reference */}
            {bookingRef && (
              <div className="bg-gray-50 rounded-xl p-4 mb-4">
                <p className="text-xs text-gray-500 mb-1">{t('Booking Reference', 'مرجع الحجز', 'Référence de réservation')}</p>
                <p className="text-2xl font-mono font-bold text-[#FF5533] tracking-wider">{bookingRef}</p>
              </div>
            )}

            {/* Booking summary */}
            <div className="bg-gray-50 rounded-xl p-4 mb-6 text-left space-y-2">
              {tourTitle && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{t('Tour', 'الجولة', 'Circuit')}</span>
                  <span className="font-medium text-gray-900">{tourTitle}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('Group', 'المجموعة', 'Groupe')}</span>
                <span className="font-medium text-gray-900">{groupName}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('People', 'أشخاص', 'Personnes')}</span>
                <span className="font-medium text-gray-900">{numberOfPeople}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('Date', 'التاريخ', 'Date')}</span>
                <span className="font-medium text-gray-900">{preferredDate}</span>
              </div>
              <div className="flex justify-between text-sm border-t border-gray-200 pt-2">
                <span className="text-gray-500">{t('Total Paid', 'المبلغ المدفوع', 'Total payé')}</span>
                <span className="font-bold text-[#FF5533]">{formatPrice(estimatedTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t('Payment', 'الدفع', 'Paiement')}</span>
                <span className="font-medium text-gray-900">
                  {paidMethod === 'paypal' ? 'PayPal' : t('Cash on Arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée')}
                </span>
              </div>
            </div>

            <p className="text-gray-600 mb-8 text-sm">
              {paidMethod === 'paypal'
                ? t(
                    'Your payment has been processed. You will receive a confirmation email shortly.',
                    'تمت معالجة الدفع. ستتلقى بريد تأكيد قريبًا.',
                    'Votre paiement a été traité. Vous recevrez un e-mail de confirmation sous peu.',
                  )
                : t(
                    'Your booking is confirmed. Please pay the full amount when you arrive at the meeting point.',
                    'تم تأكيد حجزك. يرجى دفع المبلغ الكامل عند وصولك إلى نقطة الالتقاء.',
                    'Votre réservation est confirmée. Veuillez payer le montant total à votre arrivée au point de rencontre.',
                  )}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                to="/"
                className="px-6 py-3 bg-[#FF5533] text-white rounded-xl font-semibold hover:bg-[#e84a2a] transition-colors"
              >
                {t('Back to Home', 'العودة للرئيسية', 'Retour à l\'accueil')}
              </Link>
              <Link
                to="/tours"
                className="px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-[#FF5533] hover:text-[#FF5533] transition-colors"
              >
                {t('Browse Tours', 'تصفح الجولات', 'Parcourir les circuits')}
              </Link>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col" dir={dir}>
      <Navigation />
      <SEO
        title={t('Group Booking | Tamazirtino', 'حجز جماعي | تمازيرتينو', 'Réservation de groupe | Tamazirtino')}
        description={t(
          'Book group tours with special pricing for 10+ people.',
          'احجز جولات جماعية بأسعار خاصة لأكثر من 10 أشخاص.',
          'Réservez des circuits de groupe avec des tarifs spéciaux pour plus de 10 personnes.',
        )}
      />
      {/* ═══════════ Hero Header ═══════════ */}
      <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        </div>

        {/* Floating icons */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div
            className="absolute top-8 end-[12%] text-white/10"
            animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Users className="w-16 h-16 sm:w-20 sm:h-20" />
          </motion.div>
          <motion.div
            className="absolute bottom-12 start-[8%] text-white/10"
            animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >
            <Ticket className="w-14 h-14 sm:w-16 sm:h-16" />
          </motion.div>
          <motion.div
            className="absolute top-14 start-[20%] text-white/[0.07]"
            animate={{ y: [0, -8, 0], x: [0, 6, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          >
            <Percent className="w-10 h-10 sm:w-14 sm:h-14" />
          </motion.div>
          <motion.div
            className="absolute bottom-16 end-[18%] text-white/[0.07]"
            animate={{ y: [0, 8, 0], rotate: [0, 12, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          >
            <MapPin className="w-10 h-10 sm:w-12 sm:h-12" />
          </motion.div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-1.5 text-sm text-white/60 mb-6"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
              {t('Home', 'الرئيسية', 'Accueil')}
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">
              {t('Group Booking', 'حجز جماعي', 'Réservation de groupe')}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
              {t('Group Booking', 'حجز جماعي', 'Réservation de groupe')}
            </h1>
            <p className="text-white/70 text-sm sm:text-base max-w-lg">
              {t(
                'Special rates and personalized experiences for groups of 10 or more. Let us plan your perfect group adventure in Morocco.',
                'أسعار خاصة وتجارب مخصصة للمجموعات المكونة من 10 أشخاص أو أكثر. دعنا نخطط لمغامرتك الجماعية المثالية في المغرب.',
                'Tarifs spéciaux et expériences personnalisées pour les groupes de 10 personnes ou plus. Laissez-nous planifier votre aventure de groupe parfaite au Maroc.',
              )}
            </p>
          </motion.div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
            <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
          </svg>
        </div>
      </div>

      {/* ═══════════ Benefits Section ═══════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            {t('Why Book as a Group?', 'لماذا الحجز كمجموعة؟', 'Pourquoi réserver en groupe ?')}
          </h2>
          <p className="text-gray-500 max-w-xl mx-auto">
            {t(
              'Enjoy exclusive benefits when you travel together.',
              'استمتع بمزايا حصرية عندما تسافرون معًا.',
              'Profitez d\'avantages exclusifs lorsque vous voyagez ensemble.',
            )}
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-3 gap-6">
          {benefits.map((benefit, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
            >
              <div className="w-12 h-12 bg-[#FF5533]/10 rounded-xl flex items-center justify-center mb-4">
                <benefit.icon className="w-6 h-6 text-[#FF5533]" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{benefit.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════ Form + Pricing Sidebar ═══════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Form — 2 columns */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-2"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-8">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Users className="w-6 h-6 text-[#FF5533]" />
                {t('Group Booking Form', 'نموذج الحجز الجماعي', 'Formulaire de réservation de groupe')}
              </h2>

              <form onSubmit={handleProceedToPayment} className="space-y-5">
                {/* Row: Group Name + Contact Person */}
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <Building2 className="w-4 h-4 inline mr-1 text-gray-400" />
                      {t('Group Name / Organization', 'اسم المجموعة / المنظمة', 'Nom du groupe / Organisation')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder={t('e.g. ABC Travel Club', 'مثال: نادي السفر', 'ex. Club de voyage ABC')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <User className="w-4 h-4 inline mr-1 text-gray-400" />
                      {t('Contact Person', 'الشخص المسؤول', 'Personne de contact')} *
                    </label>
                    <input
                      type="text"
                      required
                      value={contactPerson}
                      onChange={(e) => setContactPerson(e.target.value)}
                      placeholder={t('Full name', 'الاسم الكامل', 'Nom complet')}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Row: Email + Phone */}
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <Mail className="w-4 h-4 inline mr-1 text-gray-400" />
                      {t('Email', 'البريد الإلكتروني', 'E-mail')} *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="email@example.com"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <Phone className="w-4 h-4 inline mr-1 text-gray-400" />
                      {t('Phone', 'الهاتف', 'Téléphone')} *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+212 600 000 000"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Number of People */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <Users className="w-4 h-4 inline mr-1 text-gray-400" />
                    {t('Number of People', 'عدد الأشخاص', 'Nombre de personnes')} *
                    <span className="text-[#FF5533] font-semibold ms-2">
                      {numberOfPeople} {t('people', 'شخص', 'personnes')}
                      {numberOfPeople >= 10 && (
                        <span className="text-green-600 ms-2">
                          ({getDiscountLabel(numberOfPeople)} {t('off', 'خصم', 'de réduction')})
                        </span>
                      )}
                    </span>
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    step={1}
                    value={numberOfPeople}
                    onChange={(e) => setNumberOfPeople(Number(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#FF5533]"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>10</span>
                    <span>25</span>
                    <span>50</span>
                    <span>75</span>
                    <span>100</span>
                  </div>
                </div>

                {/* Row: Preferred Tour + Preferred Date */}
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <MapPin className="w-4 h-4 inline mr-1 text-gray-400" />
                      {t('Select Tour', 'اختر الجولة', 'Sélectionner un circuit')} *
                    </label>
                    <select
                      required
                      value={preferredTourId}
                      onChange={(e) => { setPreferredTourId(e.target.value); setShowPayment(false); }}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm bg-white"
                    >
                      <option value="">{t('-- Select a tour --', '-- اختر جولة --', '-- Sélectionner un circuit --')}</option>
                      {toursLoading ? (
                        <option disabled>{t('Loading tours...', 'جاري تحميل الجولات...', 'Chargement des circuits...')}</option>
                      ) : (
                        tours.map((tour) => (
                          <option key={tour.id} value={tour.id}>
                            {language === 'ar' ? tour.title_ar : tour.title_en} — {formatPrice(tour.price)}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      <Calendar className="w-4 h-4 inline mr-1 text-gray-400" />
                      {t('Preferred Date', 'التاريخ المفضل', 'Date préférée')} *
                    </label>
                    <input
                      type="date"
                      required
                      min={minDate}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                {/* Budget Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <DollarSign className="w-4 h-4 inline mr-1 text-gray-400" />
                    {t('Budget Range (optional)', 'نطاق الميزانية (اختياري)', 'Fourchette budgétaire (optionnel)')}
                  </label>
                  <select
                    value={budgetRange}
                    onChange={(e) => setBudgetRange(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm bg-white"
                  >
                    <option value="">{t('-- Select budget range --', '-- اختر نطاق الميزانية --', '-- Sélectionner une fourchette budgétaire --')}</option>
                    {budgetOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Special Requests */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    <MessageSquare className="w-4 h-4 inline mr-1 text-gray-400" />
                    {t('Special Requests', 'طلبات خاصة', 'Demandes spéciales')}
                  </label>
                  <textarea
                    rows={4}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder={t(
                      'Any dietary needs, accessibility requirements, preferred activities...',
                      'أي احتياجات غذائية، متطلبات إمكانية الوصول، أنشطة مفضلة...',
                      'Besoins alimentaires, exigences d\'accessibilité, activités préférées...',
                    )}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#FF5533] focus:ring-2 focus:ring-[#FF5533]/20 outline-none transition-all text-sm resize-none"
                  />
                </div>

                {/* Proceed to Payment / Payment Section */}
                {!showPayment ? (
                  <motion.button
                    type="submit"
                    disabled={submitting || !preferredTourId}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full bg-[#FF5533] hover:bg-[#e84a2a] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <CreditCard className="w-5 h-5" />
                    {!preferredTourId
                      ? t('Select a Tour to Continue', 'اختر جولة للمتابعة', 'Sélectionnez un circuit pour continuer')
                      : t('Proceed to Payment', 'المتابعة للدفع', 'Procéder au paiement')}
                    {selectedTour && (
                      <span className="bg-white/20 px-3 py-0.5 rounded-full text-sm ms-2">
                        {formatPrice(estimatedTotal)}
                      </span>
                    )}
                  </motion.button>
                ) : (
                  <div id="payment-section" className="space-y-6 border-t border-gray-200 pt-6">
                    {/* Order Summary */}
                    <div className="bg-gray-50 rounded-xl p-5 space-y-3">
                      <h3 className="font-bold text-gray-900 flex items-center gap-2">
                        <Ticket className="w-5 h-5 text-[#FF5533]" />
                        {t('Order Summary', 'ملخص الطلب', 'Résumé de la commande')}
                      </h3>
                      {selectedTour && (
                        <div className="flex items-start gap-3">
                          {selectedTour.image && (
                            <img src={selectedTour.image} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0" />
                          )}
                          <div>
                            <p className="font-medium text-gray-900">
                              {language === 'ar' ? selectedTour.title_ar : selectedTour.title_en}
                            </p>
                            <p className="text-xs text-gray-500">
                              {numberOfPeople} {t('people', 'شخص', 'personnes')} &bull; {preferredDate}
                            </p>
                          </div>
                        </div>
                      )}
                      <div className="space-y-1.5 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">{t('Base price / person', 'السعر / شخص', 'Prix de base / personne')}</span>
                          <span className="text-gray-900">{formatPrice(basePrice)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">{t('People', 'أشخاص', 'Personnes')}</span>
                          <span className="text-gray-900">&times; {numberOfPeople}</span>
                        </div>
                        {discount > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>{t('Group discount', 'خصم المجموعة', 'Réduction de groupe')}</span>
                            <span>-{discount}%</span>
                          </div>
                        )}
                        <div className="flex justify-between font-bold text-lg border-t border-gray-200 pt-2">
                          <span className="text-gray-900">{t('Total', 'الإجمالي', 'Total')}</span>
                          <span className="text-[#FF5533]">{formatPrice(estimatedTotal)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Payment Method Selection */}
                    <div>
                      <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-4">
                        <Shield className="w-4 h-4 text-green-500" />
                        <span className="font-semibold">{t('Secure Payment', 'دفع آمن', 'Paiement sécurisé')}</span>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3 mb-5">
                        {/* PayPal */}
                        <button
                          type="button"
                          onClick={() => { setPaymentMethod('paypal'); setPaymentError(''); }}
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
                              <p className="text-xs text-gray-500">{t('Pay securely with PayPal', 'ادفع بأمان عبر PayPal', 'Payez en toute sécurité avec PayPal')}</p>
                            </div>
                            {paymentMethod === 'paypal' && (
                              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#FF5533] flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            )}
                          </div>
                        </button>

                        {/* Cash */}
                        <button
                          type="button"
                          onClick={() => { setPaymentMethod('cash'); setPaymentError(''); }}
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
                              <p className="font-semibold text-gray-900">{t('Cash on Arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée')}</p>
                              <p className="text-xs text-gray-500">{t('Pay in cash when you arrive', 'ادفع نقدا عند وصولك', 'Payez en espèces à votre arrivée')}</p>
                            </div>
                            {paymentMethod === 'cash' && (
                              <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#FF5533] flex items-center justify-center">
                                <Check className="w-3 h-3 text-white" />
                              </div>
                            )}
                          </div>
                        </button>
                      </div>

                      {/* PayPal Buttons */}
                      {paymentMethod === 'paypal' && isPayPalConfigured && (
                        <div className="border border-gray-200 rounded-xl p-5 bg-gray-50/50">
                          <PayPalScriptProvider
                            options={{
                              clientId: PAYPAL_CLIENT_ID,
                              currency: (settings.currency as string) || 'USD',
                              intent: 'capture',
                            }}
                          >
                            <PayPalButtons
                              style={{ layout: 'vertical', shape: 'rect', label: 'paypal', color: 'gold' }}
                              disabled={submitting}
                              createOrder={(_data, actions) => {
                                return actions.order.create({
                                  intent: 'CAPTURE',
                                  purchase_units: [{
                                    description: `Group Booking: ${groupName} - ${language === 'ar' ? selectedTour?.title_ar : selectedTour?.title_en}`,
                                    amount: {
                                      currency_code: (settings.currency as string) || 'USD',
                                      value: estimatedTotal.toFixed(2),
                                    },
                                    custom_id: `group-${preferredTourId}-${Date.now()}`,
                                  }],
                                });
                              }}
                              onApprove={async (data, actions) => {
                                if (!actions.order) return;
                                const details = await actions.order.capture();
                                await handlePaymentSuccess(details.id || data.orderID || '');
                              }}
                              onError={(err) => {
                                console.error('PayPal error:', err);
                                setPaymentError(t('Payment failed. Please try again.', 'فشل الدفع. يرجى المحاولة مرة أخرى.', 'Échec du paiement. Veuillez réessayer.'));
                              }}
                              onCancel={() => {
                                setPaymentError(t('Payment cancelled.', 'تم إلغاء الدفع.', 'Paiement annulé.'));
                              }}
                            />
                          </PayPalScriptProvider>
                          <p className="text-center text-xs text-gray-400 mt-3">{t('Powered by PayPal', 'مدعوم من PayPal', 'Propulsé par PayPal')}</p>
                        </div>
                      )}

                      {/* PayPal not configured */}
                      {paymentMethod === 'paypal' && !isPayPalConfigured && (
                        <div className="text-center py-6 bg-yellow-50 rounded-xl border border-yellow-200">
                          <CreditCard className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                          <p className="text-yellow-800 font-medium text-sm">{t('PayPal Not Configured', 'PayPal غير مهيأ', 'PayPal non configuré')}</p>
                          <p className="text-yellow-600 text-xs mt-1">
                            {t('Please select Cash on Arrival.', 'يرجى اختيار الدفع عند الوصول.', 'Veuillez sélectionner Paiement à l\'arrivée.')}
                          </p>
                        </div>
                      )}

                      {/* Cash on Arrival */}
                      {paymentMethod === 'cash' && (
                        <div className="space-y-4">
                          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Banknote className="w-4 h-4 text-green-600" />
                              </div>
                              <div>
                                <p className="font-medium text-green-800">{t('Cash on Arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée')}</p>
                                <p className="text-sm text-green-700 mt-1">
                                  {t(
                                    'Pay the full amount in cash when you arrive at the meeting point.',
                                    'ادفع المبلغ الكامل نقدا عند وصولك إلى نقطة الالتقاء.',
                                    'Payez le montant total en espèces à votre arrivée au point de rencontre.',
                                  )}
                                </p>
                                <div className="mt-2 p-3 bg-white rounded-lg border border-green-200">
                                  <p className="text-xs text-gray-600">{t('Amount to pay:', 'المبلغ المستحق:', 'Montant à payer :')}</p>
                                  <p className="text-2xl font-bold text-[#FF5533]">{formatPrice(estimatedTotal)}</p>
                                </div>
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleCashPayment}
                            disabled={submitting}
                            className="w-full flex items-center justify-center gap-2 bg-[#FF5533] text-white px-8 py-4 rounded-xl font-semibold hover:bg-[#e64a2e] transition-all shadow-lg shadow-[#FF5533]/20 disabled:opacity-50"
                          >
                            {submitting ? (
                              <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                {t('Processing...', 'جاري المعالجة...', 'Traitement en cours...')}
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-5 h-5" />
                                {t('Confirm Booking (Pay on Arrival)', 'تأكيد الحجز (الدفع عند الوصول)', 'Confirmer la réservation (Paiement à l\'arrivée)')}
                              </>
                            )}
                          </button>
                        </div>
                      )}

                      {/* Payment error */}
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

                    {/* Edit details button */}
                    <button
                      type="button"
                      onClick={() => setShowPayment(false)}
                      className="w-full text-center text-sm text-gray-500 hover:text-gray-700 transition-colors"
                    >
                      {t('← Edit booking details', '← تعديل تفاصيل الحجز', '← Modifier les détails de la réservation')}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </motion.div>

          {/* Pricing Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="lg:col-span-1"
          >
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Ticket className="w-5 h-5 text-[#FF5533]" />
                {t('Pricing Info', 'معلومات التسعير', 'Informations tarifaires')}
              </h3>

              {/* Discount tiers */}
              <div className="space-y-3 mb-6">
                <div className="text-sm font-medium text-gray-700 mb-2">
                  {t('Group Discount Tiers', 'مستويات الخصم الجماعي', 'Niveaux de réduction de groupe')}
                </div>
                {[
                  { range: '10-19', discount: '10%', active: numberOfPeople >= 10 && numberOfPeople < 20 },
                  { range: '20-49', discount: '15%', active: numberOfPeople >= 20 && numberOfPeople < 50 },
                  { range: '50+', discount: '20%', active: numberOfPeople >= 50 },
                ].map((tier) => (
                  <div
                    key={tier.range}
                    className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm transition-all ${
                      tier.active
                        ? 'bg-[#FF5533]/10 border border-[#FF5533]/20 text-[#FF5533] font-semibold'
                        : 'bg-gray-50 border border-gray-100 text-gray-500'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      {tier.range} {t('people', 'شخص', 'personnes')}
                    </span>
                    <span>{tier.discount} {t('off', 'خصم', 'de réduction')}</span>
                  </div>
                ))}
              </div>

              {/* Price calculation */}
              {selectedTour ? (
                <div className="border-t border-gray-100 pt-4 space-y-3">
                  <div className="text-sm text-gray-500 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    {t('Estimated pricing for', 'تسعير تقديري لـ', 'Tarification estimée pour')} "{language === 'ar' ? selectedTour.title_ar : selectedTour.title_en}"
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('Base price / person', 'السعر الأساسي / شخص', 'Prix de base / personne')}</span>
                    <span className="font-medium text-gray-900">{formatPrice(basePrice)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600">{t('Group discount', 'خصم المجموعة', 'Réduction de groupe')}</span>
                      <span className="font-medium text-green-600">-{discount}%</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{t('Price / person after discount', 'السعر / شخص بعد الخصم', 'Prix / personne après réduction')}</span>
                    <span className="font-medium text-gray-900">{formatPrice(discountedPrice)}</span>
                  </div>
                  <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between items-center">
                    <span className="font-bold text-gray-900">
                      {t('Estimated Total', 'المجموع التقديري', 'Total estimé')}
                    </span>
                    <span className="text-xl font-bold text-[#FF5533]">
                      {formatPrice(estimatedTotal)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    {t(
                      '* Final price may vary based on customizations and availability.',
                      '* قد يختلف السعر النهائي بناءً على التخصيصات والتوافر.',
                      '* Le prix final peut varier en fonction des personnalisations et de la disponibilité.',
                    )}
                  </p>
                </div>
              ) : (
                <div className="border-t border-gray-100 pt-4">
                  <p className="text-sm text-gray-400 text-center py-4">
                    {t(
                      'Select a tour above to see estimated pricing.',
                      'اختر جولة أعلاه لرؤية التسعير التقديري.',
                      'Sélectionnez un circuit ci-dessus pour voir le tarif estimé.',
                    )}
                  </p>
                </div>
              )}

              {/* Help note */}
              <div className="mt-6 bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-blue-700">
                  <strong>{t('Need help?', 'هل تحتاج مساعدة؟', 'Besoin d\'aide ?')}</strong>{' '}
                  {t(
                    'Contact us directly for groups larger than 100 or custom multi-day packages.',
                    'تواصل معنا مباشرة للمجموعات الأكبر من 100 شخص أو الباقات المخصصة لعدة أيام.',
                    'Contactez-nous directement pour les groupes de plus de 100 personnes ou les forfaits personnalisés de plusieurs jours.',
                  )}
                </p>
                <Link
                  to="/contact"
                  className="inline-block mt-2 text-sm font-semibold text-blue-700 hover:text-blue-900 underline underline-offset-2"
                >
                  {t('Contact Us', 'اتصل بنا', 'Contactez-nous')}
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
