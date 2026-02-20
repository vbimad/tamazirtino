import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ChevronDown,
  HelpCircle,
  CreditCard,
  Compass,
  HeartPulse,
  MessageCircle,
  ArrowRight,
  Home,
  ChevronRight,
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { Footer } from '../components/Footer';
import SEO from '../components/SEO';

interface FAQ {
  q_en: string;
  q_ar: string;
  a_en: string;
  a_ar: string;
}

interface FAQCategory {
  id: string;
  title_en: string;
  title_ar: string;
  icon: React.ElementType;
  color: string;
  faqs: FAQ[];
}

const faqCategories: FAQCategory[] = [
  {
    id: 'general',
    title_en: 'General',
    title_ar: 'عام',
    icon: HelpCircle,
    color: 'bg-blue-50 text-blue-600 border-blue-100',
    faqs: [
      {
        q_en: 'What is Tamazirtino?',
        q_ar: 'ما هو تمازيرتينو؟',
        a_en: 'Tamazirtino is a Moroccan tourism company specializing in authentic desert tours, cultural experiences, and adventure trips across Morocco. From Sahara camel treks to Atlas Mountain hikes, we offer carefully curated journeys led by local experts.',
        a_ar: 'تمازيرتينو هي شركة سياحة مغربية متخصصة في جولات الصحراء الأصيلة والتجارب الثقافية ورحلات المغامرة عبر المغرب. من رحلات الجمال في الصحراء إلى التنزه في جبال الأطلس، نقدم رحلات مختارة بعناية يقودها خبراء محليون.',
      },
      {
        q_en: 'Where are you located?',
        q_ar: 'أين تقعون؟',
        a_en: 'Our main office is located in Marrakech, Morocco. However, we operate tours throughout the country, including the Sahara Desert, Atlas Mountains, Chefchaouen, Fez, and many more destinations.',
        a_ar: 'يقع مكتبنا الرئيسي في مراكش، المغرب. ومع ذلك، ننظم جولات في جميع أنحاء البلاد، بما في ذلك الصحراء الكبرى وجبال الأطلس وشفشاون وفاس والعديد من الوجهات الأخرى.',
      },
      {
        q_en: 'What languages do your guides speak?',
        q_ar: 'ما اللغات التي يتحدثها المرشدون؟',
        a_en: 'Our guides are multilingual and speak Arabic, French, English, and Amazigh (Berber). Some guides also speak Spanish, German, or Italian. We\'ll match you with a guide who speaks your preferred language.',
        a_ar: 'مرشدونا متعددو اللغات ويتحدثون العربية والفرنسية والإنجليزية والأمازيغية. بعض المرشدين يتحدثون أيضًا الإسبانية أو الألمانية أو الإيطالية. سنوفر لك مرشدًا يتحدث لغتك المفضلة.',
      },
    ],
  },
  {
    id: 'booking',
    title_en: 'Booking & Payment',
    title_ar: 'الحجز والدفع',
    icon: CreditCard,
    color: 'bg-orange-50 text-[#FF5533] border-orange-100',
    faqs: [
      {
        q_en: 'How do I book a tour?',
        q_ar: 'كيف أحجز جولة؟',
        a_en: 'You can book a tour directly through our website by selecting your desired tour, choosing a date, and completing the booking form. You can also contact us via email or phone, and our team will assist you with the booking process.',
        a_ar: 'يمكنك حجز جولة مباشرة من خلال موقعنا الإلكتروني عن طريق اختيار الجولة المطلوبة وتحديد التاريخ وإكمال نموذج الحجز. يمكنك أيضًا الاتصال بنا عبر البريد الإلكتروني أو الهاتف، وسيساعدك فريقنا في عملية الحجز.',
      },
      {
        q_en: 'What payment methods do you accept?',
        q_ar: 'ما طرق الدفع المقبولة؟',
        a_en: 'We accept credit/debit cards (Visa, Mastercard), bank transfers, and cash payments on arrival. For online bookings, a secure payment is processed through our payment gateway. A deposit may be required for some tours.',
        a_ar: 'نقبل بطاقات الائتمان/الخصم (فيزا، ماستركارد)، والتحويلات البنكية، والدفع نقدًا عند الوصول. للحجوزات عبر الإنترنت، يتم معالجة الدفع بشكل آمن من خلال بوابة الدفع الخاصة بنا. قد يكون مطلوبًا دفع عربون لبعض الجولات.',
      },
      {
        q_en: 'Can I cancel my booking?',
        q_ar: 'هل يمكنني إلغاء الحجز؟',
        a_en: 'Yes, free cancellation is available up to 48 hours before the tour start time for a full refund. Cancellations within 24-48 hours receive a 50% refund. Cancellations within 24 hours are non-refundable. Special conditions may apply for group bookings.',
        a_ar: 'نعم، الإلغاء المجاني متاح حتى 48 ساعة قبل وقت بدء الجولة لاسترداد كامل المبلغ. الإلغاء خلال 24-48 ساعة يحصل على استرداد 50%. الإلغاء خلال 24 ساعة غير قابل للاسترداد. قد تنطبق شروط خاصة على الحجوزات الجماعية.',
      },
      {
        q_en: 'Is there a group discount?',
        q_ar: 'هل يوجد خصم للمجموعات؟',
        a_en: 'Yes! We offer discounts for groups of 4 or more travelers. The discount varies by tour, typically ranging from 10-20%. Contact us for a custom group quote.',
        a_ar: 'نعم! نقدم خصومات للمجموعات من 4 مسافرين أو أكثر. يختلف الخصم حسب الجولة، وعادة يتراوح بين 10-20%. اتصل بنا للحصول على عرض أسعار مخصص للمجموعات.',
      },
    ],
  },
  {
    id: 'tours',
    title_en: 'Tours & Activities',
    title_ar: 'الجولات والأنشطة',
    icon: Compass,
    color: 'bg-green-50 text-green-600 border-green-100',
    faqs: [
      {
        q_en: 'What should I wear?',
        q_ar: 'ماذا يجب أن أرتدي؟',
        a_en: 'We recommend comfortable, breathable clothing. For desert tours, bring layers as temperatures drop at night. Closed-toe shoes are essential for hiking. A hat, sunglasses, and sunscreen are must-haves. We provide specific packing lists before each tour.',
        a_ar: 'نوصي بارتداء ملابس مريحة وخفيفة. لجولات الصحراء، أحضر طبقات إضافية حيث تنخفض درجات الحرارة ليلاً. الأحذية المغلقة ضرورية للمشي. قبعة ونظارات شمسية وواقي شمس أساسيات. نقدم قوائم تعبئة محددة قبل كل جولة.',
      },
      {
        q_en: 'Is it safe for children?',
        q_ar: 'هل هي آمنة للأطفال؟',
        a_en: 'Most of our tours are family-friendly and suitable for children aged 6 and above. We offer special family tours with activities designed for kids. Our guides are trained to ensure children\'s safety. Please check each tour\'s age requirements during booking.',
        a_ar: 'معظم جولاتنا مناسبة للعائلات وملائمة للأطفال من سن 6 سنوات وما فوق. نقدم جولات عائلية خاصة مع أنشطة مصممة للأطفال. مرشدونا مدربون لضمان سلامة الأطفال. يرجى التحقق من متطلبات العمر لكل جولة أثناء الحجز.',
      },
      {
        q_en: "What's included in the tour price?",
        q_ar: 'ما المشمول في سعر الجولة؟',
        a_en: 'Tour prices typically include transportation, a professional guide, meals as specified, accommodation (for multi-day tours), and all activities listed. Entrance fees to monuments and personal expenses are usually not included. Each tour page lists exactly what\'s included.',
        a_ar: 'عادة تشمل أسعار الجولات النقل والمرشد المحترف والوجبات المحددة والإقامة (للجولات متعددة الأيام) وجميع الأنشطة المدرجة. رسوم الدخول للمعالم والنفقات الشخصية عادة غير مشمولة. كل صفحة جولة تذكر بالضبط ما هو مشمول.',
      },
      {
        q_en: 'Do you provide hotel pickup?',
        q_ar: 'هل توفرون النقل من الفندق؟',
        a_en: 'Yes, we offer free hotel pickup and drop-off for most tours within Marrakech, Fez, and Casablanca city centers. For accommodations outside central areas, pickup can be arranged at a nearby meeting point. Details are confirmed after booking.',
        a_ar: 'نعم، نوفر النقل المجاني من وإلى الفندق لمعظم الجولات داخل مراكز مدن مراكش وفاس والدار البيضاء. للإقامات خارج المناطق المركزية، يمكن ترتيب نقطة التقاء قريبة. يتم تأكيد التفاصيل بعد الحجز.',
      },
    ],
  },
  {
    id: 'safety',
    title_en: 'Safety & Health',
    title_ar: 'السلامة والصحة',
    icon: HeartPulse,
    color: 'bg-red-50 text-red-600 border-red-100',
    faqs: [
      {
        q_en: 'Is camel riding safe?',
        q_ar: 'هل ركوب الجمل آمن؟',
        a_en: 'Yes, our camels are well-trained and gentle. Our experienced handlers ensure a safe and comfortable ride. We provide thorough safety instructions before mounting. If you feel uncomfortable at any point, our team will assist you immediately.',
        a_ar: 'نعم، جمالنا مدربة جيدًا ولطيفة. يضمن مناولونا ذوو الخبرة ركوبًا آمنًا ومريحًا. نقدم تعليمات سلامة شاملة قبل الركوب. إذا شعرت بعدم الراحة في أي وقت، سيساعدك فريقنا فورًا.',
      },
      {
        q_en: 'What if I have health conditions?',
        q_ar: 'ماذا لو كانت لدي ظروف صحية؟',
        a_en: 'Please inform us of any health conditions, allergies, or mobility limitations during booking. We\'ll recommend suitable tours and make necessary accommodations. Some physically demanding tours may require a minimum fitness level, which will be clearly stated.',
        a_ar: 'يرجى إبلاغنا بأي ظروف صحية أو حساسيات أو قيود حركية أثناء الحجز. سنوصي بالجولات المناسبة ونقوم بالترتيبات اللازمة. بعض الجولات المتطلبة بدنيًا قد تتطلب مستوى لياقة بدنية محددًا، والذي سيكون مذكورًا بوضوح.',
      },
      {
        q_en: 'Do you provide first aid?',
        q_ar: 'هل توفرون الإسعافات الأولية؟',
        a_en: 'Absolutely. All our guides carry first-aid kits and are trained in basic first aid. For remote desert tours, we also carry satellite communication devices for emergency situations. Your safety is always our top priority.',
        a_ar: 'بالتأكيد. جميع مرشدينا يحملون حقائب إسعافات أولية ومدربون على الإسعافات الأولية الأساسية. للجولات الصحراوية النائية، نحمل أيضًا أجهزة اتصال عبر الأقمار الصناعية لحالات الطوارئ. سلامتك هي دائمًا أولويتنا القصوى.',
      },
    ],
  },
];

export default function FAQPage() {
  const { t, language, dir } = useSettings();
  const [search, setSearch] = useState('');
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  function toggleItem(key: string) {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return faqCategories;
    const q = search.toLowerCase();
    return faqCategories
      .map((cat) => ({
        ...cat,
        faqs: cat.faqs.filter(
          (faq) =>
            faq.q_en.toLowerCase().includes(q) ||
            faq.q_ar.includes(q) ||
            faq.a_en.toLowerCase().includes(q) ||
            faq.a_ar.includes(q)
        ),
      }))
      .filter((cat) => cat.faqs.length > 0);
  }, [search]);

  const totalResults = filteredCategories.reduce((acc, cat) => acc + cat.faqs.length, 0);

  return (
    <div className="min-h-screen bg-white flex flex-col" dir={dir}>
      <SEO title="FAQ | Tamazirtino" description="Find answers to frequently asked questions about booking tours, payments, and traveling in Morocco." />
      {/* ═══════════ Professional Hero Header ═══════════ */}
      <div className="relative bg-gradient-to-br from-[#FF5533] via-[#e84a2a] to-[#cc4429] overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-black/5 rounded-full blur-3xl translate-y-1/2" />
          <div className="absolute top-1/2 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
          <div className="absolute inset-0 opacity-[0.04]" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        </div>

        {/* Floating icons */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <motion.div className="absolute top-8 end-[12%] text-white/10" animate={{ y: [0, -12, 0], rotate: [0, 8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}>
            <HelpCircle className="w-16 h-16 sm:w-20 sm:h-20" />
          </motion.div>
          <motion.div className="absolute bottom-12 start-[8%] text-white/10" animate={{ y: [0, 10, 0], rotate: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}>
            <MessageCircle className="w-14 h-14 sm:w-16 sm:h-16" />
          </motion.div>
          <motion.div className="absolute top-14 start-[20%] text-white/[0.07]" animate={{ y: [0, -8, 0], x: [0, 6, 0] }} transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}>
            <Search className="w-10 h-10 sm:w-14 sm:h-14" />
          </motion.div>
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-10 sm:pb-20">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="flex items-center gap-1.5 text-sm text-white/60 mb-6">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition-colors">
              <Home className="w-3.5 h-3.5" />
              {t('Home', 'الرئيسية', 'Accueil')}
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-white font-medium">{t('FAQ', 'الأسئلة الشائعة', 'FAQ')}</span>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-2">
              {t('Frequently Asked Questions', 'الأسئلة الشائعة', 'Questions fréquemment posées')}
            </h1>
            <p className="text-white/70 text-sm sm:text-base max-w-lg">
              {t('Find answers to common questions about our tours, booking, and travel in Morocco.', 'اعثر على إجابات للأسئلة الشائعة حول جولاتنا والحجز والسفر في المغرب.', 'Trouvez des réponses aux questions courantes sur nos circuits, réservations et voyages au Maroc.')}
            </p>
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 50" fill="none" className="w-full h-auto" preserveAspectRatio="none">
            <path d="M0 50V25C360 0 720 0 1080 12.5C1260 18.75 1350 25 1440 25V50H0Z" fill="#F9FAFB" />
          </svg>
        </div>
      </div>

      <main className="flex-1 w-full">
        {/* Search Bar */}
        <section className="bg-[#F9FAFB] pt-6 pb-2">
          <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              className="relative"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25 }}
            >
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('Search questions...', 'ابحث في الأسئلة...', 'Rechercher des questions...')}
                aria-label={t('Search questions', 'ابحث في الأسئلة', 'Rechercher des questions')}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-gray-200 text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF5533]/30 shadow-sm text-base"
              />
            </motion.div>
          </div>
        </section>

        {/* FAQ Content */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          {search.trim() && (
            <p className="text-gray-500 text-sm mb-8">
              {t(
                `Showing ${totalResults} result${totalResults !== 1 ? 's' : ''} for "${search}"`,
                `عرض ${totalResults} نتيجة لـ "${search}"`,
                `Affichage de ${totalResults} résultat${totalResults !== 1 ? 's' : ''} pour "${search}"`
              )}
            </p>
          )}

          <div className="space-y-10">
            {filteredCategories.map((category, catIdx) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: catIdx * 0.1 }}
              >
                {/* Category Header */}
                <div className="flex items-center gap-3 mb-5">
                  <div className={`w-10 h-10 rounded-xl ${category.color} flex items-center justify-center border`}>
                    <category.icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">
                    {language === 'ar' ? category.title_ar : category.title_en}
                  </h2>
                </div>

                {/* FAQ Items */}
                <div className="space-y-3">
                  {category.faqs.map((faq, faqIdx) => {
                    const key = `${category.id}-${faqIdx}`;
                    const isOpen = openItems.has(key);
                    return (
                      <div
                        key={key}
                        className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                      >
                        <button
                          onClick={() => toggleItem(key)}
                          className="w-full flex items-center justify-between px-6 py-4 text-left gap-4"
                        >
                          <span className="font-medium text-gray-900">
                            {language === 'ar' ? faq.q_ar : faq.q_en}
                          </span>
                          <motion.div
                            animate={{ rotate: isOpen ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                            className="flex-shrink-0"
                          >
                            <ChevronDown className="w-5 h-5 text-gray-400" />
                          </motion.div>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.25, ease: 'easeInOut' }}
                            >
                              <div className="px-6 pb-4 text-gray-600 text-sm leading-relaxed border-t border-gray-50 pt-3">
                                {language === 'ar' ? faq.a_ar : faq.a_en}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ))}

            {filteredCategories.length === 0 && (
              <div className="text-center py-16">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">
                  {t('No results found. Try a different search term.', 'لم يتم العثور على نتائج. جرب كلمة بحث مختلفة.', 'Aucun résultat trouvé. Essayez un autre terme de recherche.')}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Still Have Questions CTA */}
        <section className="bg-gray-50 py-16 md:py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="w-16 h-16 rounded-2xl bg-[#FF5533]/10 flex items-center justify-center mx-auto mb-6">
                <MessageCircle className="w-8 h-8 text-[#FF5533]" />
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
                {t('Still have questions?', 'لا تزال لديك أسئلة؟', 'Vous avez encore des questions ?')}
              </h2>
              <p className="text-gray-500 mb-8 max-w-lg mx-auto">
                {t(
                  "Can't find the answer you're looking for? Our friendly team is here to help.",
                  'لا تجد الإجابة التي تبحث عنها؟ فريقنا الودود هنا لمساعدتك.',
                  'Vous ne trouvez pas la réponse que vous cherchez ? Notre équipe sympathique est là pour vous aider.'
                )}
              </p>
              <Link to="/contact">
                <motion.span
                  className="inline-flex items-center gap-2 bg-[#FF5533] hover:bg-[#E6442A] text-white font-semibold px-8 py-3.5 rounded-xl transition-colors"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {t('Contact Us', 'اتصل بنا', 'Contactez-nous')}
                  <ArrowRight className="w-5 h-5" />
                </motion.span>
              </Link>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
