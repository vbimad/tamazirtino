import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import type { Tour } from '../../types';

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------
interface FAQItem {
  question: { en: string; ar: string };
  answer: { en: string; ar: string };
}

const DEFAULT_FAQS: FAQItem[] = [
  {
    question: { en: 'What should I wear?', ar: '\u{0645}\u{0627}\u{0630}\u{0627} \u{064A}\u{062C}\u{0628} \u{0623}\u{0646} \u{0623}\u{0631}\u{062A}\u{062F}\u{064A}\u{061F}' },
    answer: {
      en: 'We recommend wearing comfortable, loose-fitting clothing and closed-toe shoes. Bring a hat, sunglasses, and sunscreen for sun protection. In cooler months, a light jacket is advised as desert temperatures can drop.',
      ar: '\u{0646}\u{0648}\u{0635}\u{064A} \u{0628}\u{0627}\u{0631}\u{062A}\u{062F}\u{0627}\u{0621} \u{0645}\u{0644}\u{0627}\u{0628}\u{0633} \u{0645}\u{0631}\u{064A}\u{062D}\u{0629} \u{0648}\u{0641}\u{0636}\u{0641}\u{0627}\u{0636}\u{0629} \u{0648}\u{0623}\u{062D}\u{0630}\u{064A}\u{0629} \u{0645}\u{063A}\u{0644}\u{0642}\u{0629}. \u{0623}\u{062D}\u{0636}\u{0631} \u{0642}\u{0628}\u{0639}\u{0629} \u{0648}\u{0646}\u{0638}\u{0627}\u{0631}\u{0627}\u{062A} \u{0634}\u{0645}\u{0633}\u{064A}\u{0629} \u{0648}\u{0648}\u{0627}\u{0642}\u{064A} \u{0634}\u{0645}\u{0633}\u{064A} \u{0644}\u{0644}\u{062D}\u{0645}\u{0627}\u{064A}\u{0629}. \u{0641}\u{064A} \u{0627}\u{0644}\u{0623}\u{0634}\u{0647}\u{0631} \u{0627}\u{0644}\u{0628}\u{0627}\u{0631}\u{062F}\u{0629}\u{060C} \u{064A}\u{064F}\u{0646}\u{0635}\u{062D} \u{0628}\u{062C}\u{0627}\u{0643}\u{064A}\u{062A} \u{062E}\u{0641}\u{064A}\u{0641}\u{0629}.',
    },
  },
  {
    question: { en: 'Is it suitable for children?', ar: '\u{0647}\u{0644} \u{0647}\u{064A} \u{0645}\u{0646}\u{0627}\u{0633}\u{0628}\u{0629} \u{0644}\u{0644}\u{0623}\u{0637}\u{0641}\u{0627}\u{0644}\u{061F}' },
    answer: {
      en: 'Yes! This tour is family-friendly and suitable for children aged 4 and above. Children ride with an adult on the same camel for safety. We offer 50% off for children under 12.',
      ar: '\u{0646}\u{0639}\u{0645}! \u{0647}\u{0630}\u{0647} \u{0627}\u{0644}\u{062C}\u{0648}\u{0644}\u{0629} \u{0645}\u{0646}\u{0627}\u{0633}\u{0628}\u{0629} \u{0644}\u{0644}\u{0639}\u{0627}\u{0626}\u{0644}\u{0627}\u{062A} \u{0648}\u{0644}\u{0644}\u{0623}\u{0637}\u{0641}\u{0627}\u{0644} \u{0645}\u{0646} \u{0633}\u{0646} 4 \u{0633}\u{0646}\u{0648}\u{0627}\u{062A} \u{0641}\u{0645}\u{0627} \u{0641}\u{0648}\u{0642}. \u{064A}\u{0631}\u{0643}\u{0628} \u{0627}\u{0644}\u{0623}\u{0637}\u{0641}\u{0627}\u{0644} \u{0645}\u{0639} \u{0634}\u{062E}\u{0635} \u{0628}\u{0627}\u{0644}\u{063A} \u{0639}\u{0644}\u{0649} \u{0646}\u{0641}\u{0633} \u{0627}\u{0644}\u{062C}\u{0645}\u{0644} \u{0644}\u{0644}\u{0633}\u{0644}\u{0627}\u{0645}\u{0629}. \u{0646}\u{0642}\u{062F}\u{0645} \u{062E}\u{0635}\u{0645} 50% \u{0644}\u{0644}\u{0623}\u{0637}\u{0641}\u{0627}\u{0644} \u{062A}\u{062D}\u{062A} 12 \u{0633}\u{0646}\u{0629}.',
    },
  },
  {
    question: { en: "What's included in the price?", ar: '\u{0645}\u{0627} \u{0627}\u{0644}\u{0645}\u{0634}\u{0645}\u{0648}\u{0644} \u{0641}\u{064A} \u{0627}\u{0644}\u{0633}\u{0639}\u{0631}\u{061F}' },
    answer: {
      en: 'The price includes hotel pickup and drop-off, welcome mint tea, guided camel ride, photo stops, traditional Moroccan lunch, bottled water, and an English/Arabic-speaking guide.',
      ar: '\u{064A}\u{0634}\u{0645}\u{0644} \u{0627}\u{0644}\u{0633}\u{0639}\u{0631} \u{0627}\u{0644}\u{0627}\u{0633}\u{062A}\u{0642}\u{0628}\u{0627}\u{0644} \u{0648}\u{0627}\u{0644}\u{062A}\u{0648}\u{0635}\u{064A}\u{0644} \u{0645}\u{0646} \u{0627}\u{0644}\u{0641}\u{0646}\u{062F}\u{0642}\u{060C} \u{0634}\u{0627}\u{064A} \u{0627}\u{0644}\u{0646}\u{0639}\u{0646}\u{0627}\u{0639} \u{0627}\u{0644}\u{062A}\u{0631}\u{062D}\u{064A}\u{0628}\u{064A}\u{060C} \u{0631}\u{062D}\u{0644}\u{0629} \u{0627}\u{0644}\u{062C}\u{0645}\u{0627}\u{0644} \u{0628}\u{0635}\u{062D}\u{0628}\u{0629} \u{0645}\u{0631}\u{0634}\u{062F}\u{060C} \u{0645}\u{062D}\u{0637}\u{0627}\u{062A} \u{0627}\u{0644}\u{062A}\u{0635}\u{0648}\u{064A}\u{0631}\u{060C} \u{063A}\u{062F}\u{0627}\u{0621} \u{0645}\u{063A}\u{0631}\u{0628}\u{064A} \u{062A}\u{0642}\u{0644}\u{064A}\u{062F}\u{064A}\u{060C} \u{0645}\u{064A}\u{0627}\u{0647} \u{0645}\u{0639}\u{062F}\u{0646}\u{064A}\u{0629}\u{060C} \u{0648}\u{0645}\u{0631}\u{0634}\u{062F} \u{064A}\u{062A}\u{062D}\u{062F}\u{062B} \u{0627}\u{0644}\u{0625}\u{0646}\u{062C}\u{0644}\u{064A}\u{0632}\u{064A}\u{0629}/\u{0627}\u{0644}\u{0639}\u{0631}\u{0628}\u{064A}\u{0629}.',
    },
  },
  {
    question: { en: 'How long is the camel ride?', ar: '\u{0643}\u{0645} \u{062A}\u{0633}\u{062A}\u{063A}\u{0631}\u{0642} \u{0631}\u{062D}\u{0644}\u{0629} \u{0627}\u{0644}\u{062C}\u{0645}\u{0644}\u{061F}' },
    answer: {
      en: 'The camel ride lasts approximately 1.5 hours, taking you through scenic sand dunes with multiple photo stops along the way. The pace is gentle and suitable for beginners.',
      ar: '\u{062A}\u{0633}\u{062A}\u{063A}\u{0631}\u{0642} \u{0631}\u{062D}\u{0644}\u{0629} \u{0627}\u{0644}\u{062C}\u{0645}\u{0644} \u{062D}\u{0648}\u{0627}\u{0644}\u{064A} \u{0633}\u{0627}\u{0639}\u{0629} \u{0648}\u{0646}\u{0635}\u{0641}\u{060C} \u{062A}\u{0623}\u{062E}\u{0630}\u{0643} \u{0639}\u{0628}\u{0631} \u{0643}\u{062B}\u{0628}\u{0627}\u{0646} \u{0631}\u{0645}\u{0644}\u{064A}\u{0629} \u{062E}\u{0644}\u{0627}\u{0628}\u{0629} \u{0645}\u{0639} \u{0645}\u{062D}\u{0637}\u{0627}\u{062A} \u{062A}\u{0635}\u{0648}\u{064A}\u{0631} \u{0645}\u{062A}\u{0639}\u{062F}\u{062F}\u{0629}. \u{0627}\u{0644}\u{0648}\u{062A}\u{064A}\u{0631}\u{0629} \u{0644}\u{0637}\u{064A}\u{0641}\u{0629} \u{0648}\u{0645}\u{0646}\u{0627}\u{0633}\u{0628}\u{0629} \u{0644}\u{0644}\u{0645}\u{0628}\u{062A}\u{062F}\u{0626}\u{064A}\u{0646}.',
    },
  },
  {
    question: { en: 'Do I need prior experience?', ar: '\u{0647}\u{0644} \u{0623}\u{062D}\u{062A}\u{0627}\u{062C} \u{062E}\u{0628}\u{0631}\u{0629} \u{0633}\u{0627}\u{0628}\u{0642}\u{0629}\u{061F}' },
    answer: {
      en: 'No prior experience is needed! Our trained guides will provide a safety briefing and help you mount and dismount the camel. The camels are well-trained and gentle.',
      ar: '\u{0644}\u{0627} \u{062A}\u{062D}\u{062A}\u{0627}\u{062C} \u{0623}\u{064A} \u{062E}\u{0628}\u{0631}\u{0629} \u{0633}\u{0627}\u{0628}\u{0642}\u{0629}! \u{0633}\u{064A}\u{0642}\u{062F}\u{0645} \u{0645}\u{0631}\u{0634}\u{062F}\u{0648}\u{0646}\u{0627} \u{0627}\u{0644}\u{0645}\u{062F}\u{0631}\u{0628}\u{0648}\u{0646} \u{0625}\u{0631}\u{0634}\u{0627}\u{062F}\u{0627}\u{062A} \u{0627}\u{0644}\u{0633}\u{0644}\u{0627}\u{0645}\u{0629} \u{0648}\u{0633}\u{064A}\u{0633}\u{0627}\u{0639}\u{062F}\u{0648}\u{0646}\u{0643} \u{0641}\u{064A} \u{0631}\u{0643}\u{0648}\u{0628} \u{0648}\u{0646}\u{0632}\u{0648}\u{0644} \u{0627}\u{0644}\u{062C}\u{0645}\u{0644}. \u{0627}\u{0644}\u{062C}\u{0645}\u{0627}\u{0644} \u{0645}\u{062F}\u{0631}\u{0628}\u{0629} \u{062C}\u{064A}\u{062F}\u{064B}\u{0627} \u{0648}\u{0644}\u{0637}\u{064A}\u{0641}\u{0629}.',
    },
  },
  {
    question: { en: 'What if it rains?', ar: '\u{0645}\u{0627}\u{0630}\u{0627} \u{0644}\u{0648} \u{0623}\u{0645}\u{0637}\u{0631}\u{062A}\u{061F}' },
    answer: {
      en: 'Rain in the desert is very rare. In the unlikely event of severe weather, we will offer you a full reschedule or refund. Light rain usually doesn\'t affect the tour.',
      ar: '\u{0627}\u{0644}\u{0645}\u{0637}\u{0631} \u{0641}\u{064A} \u{0627}\u{0644}\u{0635}\u{062D}\u{0631}\u{0627}\u{0621} \u{0646}\u{0627}\u{062F}\u{0631} \u{062C}\u{062F}\u{064B}\u{0627}. \u{0641}\u{064A} \u{062D}\u{0627}\u{0644}\u{0629} \u{0627}\u{0644}\u{0637}\u{0642}\u{0633} \u{0627}\u{0644}\u{0633}\u{064A}\u{0626} \u{063A}\u{064A}\u{0631} \u{0627}\u{0644}\u{0645}\u{062A}\u{0648}\u{0642}\u{0639}\u{060C} \u{0633}\u{0646}\u{0642}\u{062F}\u{0645} \u{0644}\u{0643} \u{0625}\u{0639}\u{0627}\u{062F}\u{0629} \u{062C}\u{062F}\u{0648}\u{0644}\u{0629} \u{0643}\u{0627}\u{0645}\u{0644}\u{0629} \u{0623}\u{0648} \u{0627}\u{0633}\u{062A}\u{0631}\u{062F}\u{0627}\u{062F}. \u{0627}\u{0644}\u{0645}\u{0637}\u{0631} \u{0627}\u{0644}\u{062E}\u{0641}\u{064A}\u{0641} \u{0639}\u{0627}\u{062F}\u{0629} \u{0644}\u{0627} \u{064A}\u{0624}\u{062B}\u{0631} \u{0639}\u{0644}\u{0649} \u{0627}\u{0644}\u{062C}\u{0648}\u{0644}\u{0629}.',
    },
  },
  {
    question: { en: 'Can I bring my camera?', ar: '\u{0647}\u{0644} \u{064A}\u{0645}\u{0643}\u{0646}\u{0646}\u{064A} \u{0625}\u{062D}\u{0636}\u{0627}\u{0631} \u{0627}\u{0644}\u{0643}\u{0627}\u{0645}\u{064A}\u{0631}\u{0627}\u{061F}' },
    answer: {
      en: 'Absolutely! We encourage you to bring your camera or smartphone. We recommend a protective case as there can be sand. Our guide will be happy to take group photos for you.',
      ar: '\u{0628}\u{0627}\u{0644}\u{062A}\u{0623}\u{0643}\u{064A}\u{062F}! \u{0646}\u{0634}\u{062C}\u{0639}\u{0643} \u{0639}\u{0644}\u{0649} \u{0625}\u{062D}\u{0636}\u{0627}\u{0631} \u{0627}\u{0644}\u{0643}\u{0627}\u{0645}\u{064A}\u{0631}\u{0627} \u{0623}\u{0648} \u{0647}\u{0627}\u{062A}\u{0641}\u{0643} \u{0627}\u{0644}\u{0630}\u{0643}\u{064A}. \u{0646}\u{0648}\u{0635}\u{064A} \u{0628}\u{063A}\u{0644}\u{0627}\u{0641} \u{0648}\u{0627}\u{0642}\u{064D} \u{0644}\u{0648}\u{062C}\u{0648}\u{062F} \u{0627}\u{0644}\u{0631}\u{0645}\u{0627}\u{0644}. \u{0633}\u{064A}\u{0643}\u{0648}\u{0646} \u{0645}\u{0631}\u{0634}\u{062F}\u{0646}\u{0627} \u{0633}\u{0639}\u{064A}\u{062F}\u{064B}\u{0627} \u{0628}\u{0627}\u{0644}\u{062A}\u{0642}\u{0627}\u{0637} \u{0635}\u{0648}\u{0631} \u{062C}\u{0645}\u{0627}\u{0639}\u{064A}\u{0629} \u{0644}\u{0643}\u{0645}.',
    },
  },
  {
    question: { en: 'Is food and water provided?', ar: '\u{0647}\u{0644} \u{064A}\u{062A}\u{0645} \u{062A}\u{0648}\u{0641}\u{064A}\u{0631} \u{0627}\u{0644}\u{0637}\u{0639}\u{0627}\u{0645} \u{0648}\u{0627}\u{0644}\u{0645}\u{0627}\u{0621}\u{061F}' },
    answer: {
      en: 'Yes! A traditional Moroccan lunch is included, along with welcome mint tea and bottled water throughout the tour. Please inform us in advance of any dietary requirements or allergies.',
      ar: '\u{0646}\u{0639}\u{0645}! \u{064A}\u{0634}\u{0645}\u{0644} \u{063A}\u{062F}\u{0627}\u{0621} \u{0645}\u{063A}\u{0631}\u{0628}\u{064A} \u{062A}\u{0642}\u{0644}\u{064A}\u{062F}\u{064A}\u{060C} \u{0628}\u{0627}\u{0644}\u{0625}\u{0636}\u{0627}\u{0641}\u{0629} \u{0625}\u{0644}\u{0649} \u{0634}\u{0627}\u{064A} \u{0627}\u{0644}\u{0646}\u{0639}\u{0646}\u{0627}\u{0639} \u{0627}\u{0644}\u{062A}\u{0631}\u{062D}\u{064A}\u{0628}\u{064A} \u{0648}\u{0645}\u{064A}\u{0627}\u{0647} \u{0645}\u{0639}\u{062F}\u{0646}\u{064A}\u{0629} \u{0637}\u{0648}\u{0627}\u{0644} \u{0627}\u{0644}\u{062C}\u{0648}\u{0644}\u{0629}. \u{064A}\u{0631}\u{062C}\u{0649} \u{0625}\u{0628}\u{0644}\u{0627}\u{063A}\u{0646}\u{0627} \u{0645}\u{0633}\u{0628}\u{0642}\u{064B}\u{0627} \u{0628}\u{0623}\u{064A} \u{0645}\u{062A}\u{0637}\u{0644}\u{0628}\u{0627}\u{062A} \u{063A}\u{0630}\u{0627}\u{0626}\u{064A}\u{0629} \u{0623}\u{0648} \u{062D}\u{0633}\u{0627}\u{0633}\u{064A}\u{0629}.',
    },
  },
];

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface TourFAQProps {
  faq?: Tour['faq'];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function TourFAQ({ faq: faqProp }: TourFAQProps) {
  const { t, language } = useSettings();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Use dynamic FAQ data if provided, otherwise fall back to hardcoded defaults
  const FAQS: FAQItem[] =
    faqProp && faqProp.length > 0
      ? faqProp.map((item) => ({
          question: { en: item.question_en ?? '', ar: item.question_ar ?? '' },
          answer: { en: item.answer_en ?? '', ar: item.answer_ar ?? '' },
        }))
      : DEFAULT_FAQS;

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-[#FF5533]/10 rounded-full flex items-center justify-center">
          <HelpCircle className="w-5 h-5 text-[#FF5533]" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">
          {t('Frequently Asked Questions', '\u{0627}\u{0644}\u{0623}\u{0633}\u{0626}\u{0644}\u{0629} \u{0627}\u{0644}\u{0634}\u{0627}\u{0626}\u{0639}\u{0629}', 'Questions fréquentes')}
        </h2>
      </div>

      <div className="space-y-3">
        {FAQS.map((faq, index) => (
          <div
            key={index}
            className={`rounded-xl border transition-colors ${
              openIndex === index
                ? 'border-[#FF5533]/20 bg-[#FF5533]/5'
                : 'border-gray-100 bg-gray-50 hover:border-gray-200'
            }`}
          >
            <button
              onClick={() => toggle(index)}
              className="w-full flex items-center justify-between p-4 sm:p-5 text-left"
            >
              <span className="font-semibold text-gray-900 pr-4">
                {language === 'ar' ? faq.question.ar : faq.question.en}
              </span>
              <motion.div
                animate={{ rotate: openIndex === index ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                className="flex-shrink-0"
              >
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </motion.div>
            </button>

            <AnimatePresence>
              {openIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {language === 'ar' ? faq.answer.ar : faq.answer.en}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
