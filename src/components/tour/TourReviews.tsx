import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Star, BadgeCheck, ChevronDown } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import type { Tour } from '../../types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface Review {
  name: string;
  initials: string;
  country: { en: string; ar: string; flag: string };
  rating: number;
  date: string;
  text: { en: string; ar: string };
  gradient: string;
}

// ---------------------------------------------------------------------------
// Hardcoded reviews data
// ---------------------------------------------------------------------------
const GRADIENTS = [
  'from-rose-500 to-orange-400',
  'from-blue-500 to-cyan-400',
  'from-violet-500 to-purple-400',
  'from-emerald-500 to-teal-400',
  'from-amber-500 to-yellow-400',
  'from-pink-500 to-fuchsia-400',
  'from-indigo-500 to-blue-400',
  'from-red-500 to-rose-400',
];

const DEFAULT_REVIEWS: Review[] = [
  {
    name: 'Sarah Mitchell',
    initials: 'SM',
    country: { en: 'United States', ar: 'الولايات المتحدة', flag: '\u{1F1FA}\u{1F1F8}' },
    rating: 5,
    date: '2025-12-15',
    text: {
      en: 'Absolutely magical experience! The camel ride through the dunes at sunset was breathtaking. Our guide was incredibly knowledgeable about the desert and local culture. Highly recommend this tour to anyone visiting Morocco.',
      ar: 'تجربة ساحرة حق\u{0651}ا! ركوب الجمال عبر الكثبان عند الغروب كان خلاب\u{064B}ا. كان مرشدنا على دراية كبيرة بالصحراء والثقافة المحلية. أنصح بشدة بهذه الجولة لأي شخص يزور المغرب.',
    },
    gradient: GRADIENTS[0],
  },
  {
    name: '\u{0623}\u{062D}\u{0645}\u{062F} \u{0628}\u{0646} \u{0639}\u{0644}\u{064A}',
    initials: '\u{0623}\u{0639}',
    country: { en: 'Saudi Arabia', ar: 'المملكة العربية السعودية', flag: '\u{1F1F8}\u{1F1E6}' },
    rating: 5,
    date: '2025-11-28',
    text: {
      en: 'A wonderful tour that exceeded all my expectations. The traditional lunch was delicious and the desert scenery was stunning. The team made us feel very welcome.',
      ar: 'جولة رائعة تجاوزت كل توقعاتي. الغداء التقليدي كان لذيذ\u{064B}ا والمناظر الصحراوية كانت مذهلة. الفريق جعلنا نشعر بترحيب كبير.',
    },
    gradient: GRADIENTS[1],
  },
  {
    name: 'Marco Rossi',
    initials: 'MR',
    country: { en: 'Italy', ar: 'إيطاليا', flag: '\u{1F1EE}\u{1F1F9}' },
    rating: 4,
    date: '2025-11-10',
    text: {
      en: 'Great experience overall. The camel trek was the highlight of our Morocco trip. Only reason for 4 stars is the pickup was slightly delayed, but everything else was perfect.',
      ar: 'تجربة رائعة بشكل عام. رحلة الجمال كانت أبرز ما في رحلتنا إلى المغرب. السبب الوحيد لـ 4 نجوم هو أن الاستقبال تأخر قليل\u{064B}ا، لكن كل شيء آخر كان مثالي\u{064B}ا.',
    },
    gradient: GRADIENTS[2],
  },
  {
    name: 'Emily Chen',
    initials: 'EC',
    country: { en: 'Canada', ar: 'كندا', flag: '\u{1F1E8}\u{1F1E6}' },
    rating: 5,
    date: '2025-10-22',
    text: {
      en: 'This was the most unforgettable part of our vacation! The desert landscape is otherworldly. Our guide shared fascinating stories about Berber traditions. The mint tea was a lovely touch.',
      ar: 'كانت هذه الجزء الأكثر تميز\u{064B}ا في عطلتنا! المناظر الصحراوية خيالية. شارك مرشدنا قصص\u{064B}ا رائعة عن تقاليد الأمازيغ. شاي النعناع كان لمسة جميلة.',
    },
    gradient: GRADIENTS[3],
  },
  {
    name: 'Youssef El Amrani',
    initials: 'YA',
    country: { en: 'Morocco', ar: 'المغرب', flag: '\u{1F1F2}\u{1F1E6}' },
    rating: 5,
    date: '2025-10-05',
    text: {
      en: 'Even as a local, this tour showed me a side of the desert I had never experienced before. Professional organization and amazing hospitality. Proud of this Moroccan experience!',
      ar: 'حتى كمغربي، أظهرت لي هذه الجولة جانب\u{064B}ا من الصحراء لم أختبره من قبل. تنظيم احترافي وضيافة مذهلة. فخور بهذه التجربة المغربية!',
    },
    gradient: GRADIENTS[4],
  },
  {
    name: 'Lisa M\u{00FC}ller',
    initials: 'LM',
    country: { en: 'Germany', ar: 'ألمانيا', flag: '\u{1F1E9}\u{1F1EA}' },
    rating: 4,
    date: '2025-09-18',
    text: {
      en: 'Very well organized tour with friendly and professional staff. The camel ride was gentle and enjoyable. Beautiful photo opportunities at every stop. Would definitely book again.',
      ar: 'جولة منظمة جيد\u{064B}ا مع طاقم ودود ومحترف. ركوب الجمال كان لطيف\u{064B}ا وممتع\u{064B}ا. فرص تصوير جميلة في كل محطة. بالتأكيد سأحجز مرة أخرى.',
    },
    gradient: GRADIENTS[5],
  },
  {
    name: 'Karim Benali',
    initials: 'KB',
    country: { en: 'France', ar: 'فرنسا', flag: '\u{1F1EB}\u{1F1F7}' },
    rating: 5,
    date: '2025-09-02',
    text: {
      en: 'An authentic and immersive desert experience. The guide spoke perfect French and English which was a plus. The traditional lunch in the tent was a highlight. Merci beaucoup!',
      ar: 'تجربة صحراوية أصيلة وغامرة. المرشد كان يتحدث الفرنسية والإنجليزية بطلاقة وهذا كان ميزة إضافية. الغداء التقليدي في الخيمة كان من أبرز اللحظات. شكر\u{064B}ا جزيل\u{064B}ا!',
    },
    gradient: GRADIENTS[6],
  },
  {
    name: 'Jessica Thompson',
    initials: 'JT',
    country: { en: 'United Kingdom', ar: 'المملكة المتحدة', flag: '\u{1F1EC}\u{1F1E7}' },
    rating: 4,
    date: '2025-08-20',
    text: {
      en: 'Lovely day out in the desert. The camels were well cared for and the scenery was absolutely gorgeous. The welcome tea ceremony was a charming start. Great value for money.',
      ar: 'يوم جميل في الصحراء. الجمال كانت محافظ\u{064B}ا عليها بشكل جيد والمناظر كانت رائعة للغاية. حفل شاي الترحيب كان بداية ساحرة. قيمة ممتازة مقابل السعر.',
    },
    gradient: GRADIENTS[7],
  },
];

// Default rating breakdown
const DEFAULT_breakdown = [
  { stars: 5, percentage: 70 },
  { stars: 4, percentage: 22 },
  { stars: 3, percentage: 5 },
  { stars: 2, percentage: 2 },
  { stars: 1, percentage: 1 },
];

const DEFAULT_overallRating = 4.8;
const DEFAULT_totalReviews = 247;
const INITIAL_VISIBLE = 4;

// ---------------------------------------------------------------------------
// Helper: generate initials from a name
// ---------------------------------------------------------------------------
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

// ---------------------------------------------------------------------------
// Helper: compute rating breakdown from reviews array
// ---------------------------------------------------------------------------
function computeBreakdown(reviews: Review[]) {
  const total = reviews.length;
  if (total === 0) return { overallRating: 0, totalReviews: 0, breakdown: DEFAULT_breakdown };

  const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  let sum = 0;
  for (const r of reviews) {
    const clamped = Math.max(1, Math.min(5, Math.round(r.rating)));
    counts[clamped]++;
    sum += r.rating;
  }
  const overallRating = Math.round((sum / total) * 10) / 10;
  const breakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    percentage: Math.round((counts[stars] / total) * 100),
  }));
  return { overallRating, totalReviews: total, breakdown };
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
interface TourReviewsProps {
  reviews?: Tour['reviews'];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function TourReviews({ reviews: reviewsProp }: TourReviewsProps) {
  const { t, language } = useSettings();
  const [showAll, setShowAll] = useState(false);

  // Convert API reviews to the internal Review format, or fall back to defaults
  const REVIEWS: Review[] = useMemo(() => {
    if (reviewsProp && reviewsProp.length > 0) {
      return reviewsProp.map((r, idx) => ({
        name: r.name ?? '',
        initials: getInitials(r.name ?? ''),
        country: { en: r.country ?? '', ar: r.country ?? '', flag: r.country_flag ?? '' },
        rating: r.rating ?? 0,
        date: r.date ?? '',
        text: { en: r.text_en ?? '', ar: r.text_ar ?? '' },
        gradient: GRADIENTS[idx % GRADIENTS.length],
      }));
    }
    return DEFAULT_REVIEWS;
  }, [reviewsProp]);

  const { overallRating, totalReviews, breakdown } = useMemo(() => {
    if (reviewsProp && reviewsProp.length > 0) {
      return computeBreakdown(REVIEWS);
    }
    return {
      overallRating: DEFAULT_overallRating,
      totalReviews: DEFAULT_totalReviews,
      breakdown: DEFAULT_breakdown,
    };
  }, [REVIEWS, reviewsProp]);

  const visibleReviews = showAll ? REVIEWS : REVIEWS.slice(0, INITIAL_VISIBLE);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-white rounded-2xl p-6 sm:p-8 shadow-sm"
    >
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {t('Guest Reviews', '\u{062A}\u{0642}\u{064A}\u{064A}\u{0645}\u{0627}\u{062A} \u{0627}\u{0644}\u{0636}\u{064A}\u{0648}\u{0641}', 'Avis des voyageurs')}
      </h2>

      {/* ---- Overall Summary ---- */}
      <div className="flex flex-col sm:flex-row gap-8 mb-8 pb-8 border-b border-gray-100">
        {/* Big number */}
        <div className="flex flex-col items-center sm:items-start">
          <span className="text-5xl font-bold text-gray-900">{overallRating}</span>
          <div className="flex items-center gap-0.5 mt-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-5 h-5 ${
                  i < Math.round(overallRating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-gray-200 fill-gray-200'
                }`}
              />
            ))}
          </div>
          <span className="text-sm text-gray-500 mt-1">
            {totalReviews} {t('reviews', '\u{062A}\u{0642}\u{064A}\u{064A}\u{0645}', 'avis')}
          </span>
        </div>

        {/* Breakdown bars */}
        <div className="flex-1 space-y-2">
          {breakdown.map((item) => (
            <div key={item.stars} className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-8 text-right">{item.stars}</span>
              <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400 flex-shrink-0" />
              <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-yellow-400 rounded-full"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${item.percentage}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, delay: 0.1 * (5 - item.stars) }}
                />
              </div>
              <span className="text-sm text-gray-400 w-10">{item.percentage}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* ---- Review Cards Grid ---- */}
      <div className="grid md:grid-cols-2 gap-4">
        {visibleReviews.map((review, index) => (
          <motion.div
            key={review.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: index * 0.08 }}
            className="bg-gray-50 rounded-xl p-5 border border-gray-100 hover:shadow-md transition-shadow"
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-3">
              <div
                className={`w-10 h-10 rounded-full bg-gradient-to-br ${review.gradient} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
              >
                {review.initials}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-gray-900 text-sm truncate">
                    {review.name}
                  </span>
                  <BadgeCheck className="w-4 h-4 text-blue-500 flex-shrink-0" />
                </div>
                <span className="text-xs text-gray-500">
                  {review.country.flag}{' '}
                  {language === 'ar' ? review.country.ar : review.country.en}
                </span>
              </div>
            </div>

            {/* Stars + date */}
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < review.rating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-200 fill-gray-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-gray-400">{review.date}</span>
            </div>

            {/* Review text */}
            <p className="text-sm text-gray-600 leading-relaxed">
              {language === 'ar' ? review.text.ar : review.text.en}
            </p>
          </motion.div>
        ))}
      </div>

      {/* ---- Show more button ---- */}
      {!showAll && REVIEWS.length > INITIAL_VISIBLE && (
        <div className="mt-6 text-center">
          <button
            onClick={() => setShowAll(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
          >
            {t(
              `Show All ${REVIEWS.length} Reviews`,
              `\u{0639}\u{0631}\u{0636} \u{062C}\u{0645}\u{064A}\u{0639} \u{0627}\u{0644}\u{062A}\u{0642}\u{064A}\u{064A}\u{0645}\u{0627}\u{062A} (${REVIEWS.length})`,
              `Voir tous les ${REVIEWS.length} avis`,
            )}
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      )}
    </motion.div>
  );
}
