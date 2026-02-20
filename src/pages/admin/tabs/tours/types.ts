import type { DurationUnit } from '../../../../types';

export interface TourFormData {
  title_en: string;
  title_ar: string;
  slug: string;
  description_en: string;
  description_ar: string;
  price: number;
  duration: number;
  duration_unit: DurationUnit;
  city_id: string;
  image: string;
  gallery: string[];
  includes: string[];
  excludes: string[];
  badge: string;
  max_capacity: number;
  featured: boolean;
  active: boolean;
  is_combo: boolean;
  combo_activities: string[];
  combo_description_en: string;
  combo_description_ar: string;
  combo_original_value: number;
  highlights_en: string[];
  highlights_ar: string[];
  itinerary: Array<{
    time: string;
    title_en: string;
    title_ar: string;
    description_en: string;
    description_ar: string;
    icon: string;
  }>;
  reviews: Array<{
    name: string;
    country: string;
    country_flag: string;
    rating: number;
    date: string;
    text_en: string;
    text_ar: string;
  }>;
  faq: Array<{
    question_en: string;
    question_ar: string;
    answer_en: string;
    answer_ar: string;
  }>;
}

export const COMBO_ACTIVITY_OPTIONS: { en: string; ar: string; fr: string }[] = [
  { en: 'Camel Ride', ar: 'ركوب الجمل', fr: 'Balade \u00e0 dos de chameau' },
  { en: 'Quad Biking', ar: 'ركوب الدراجات الرباعية', fr: 'Quad' },
  { en: 'Traditional Dinner', ar: 'عشاء تقليدي', fr: 'D\u00eener traditionnel' },
  { en: 'Desert Camping', ar: 'تخييم صحراوي', fr: 'Camping dans le d\u00e9sert' },
  { en: 'Sandboarding', ar: 'التزلج على الرمال', fr: 'Surf des sables' },
  { en: 'Photography Session', ar: 'جلسة تصوير', fr: 'S\u00e9ance photo' },
  { en: 'Henna Tattoo', ar: 'حناء', fr: 'Tatouage au henn\u00e9' },
  { en: 'Tea Ceremony', ar: 'حفل الشاي', fr: 'C\u00e9r\u00e9monie du th\u00e9' },
];

export const ITINERARY_ICON_OPTIONS = [
  'Car', 'Coffee', 'Compass', 'Camera', 'UtensilsCrossed',
  'Map', 'Mountain', 'Sun', 'Tent', 'Music',
];

export const EMPTY_FORM: TourFormData = {
  title_en: '',
  title_ar: '',
  slug: '',
  description_en: '',
  description_ar: '',
  price: 0,
  duration: 1,
  duration_unit: 'hours',
  city_id: '',
  image: '',
  gallery: [],
  includes: [],
  excludes: [],
  badge: '',
  max_capacity: 20,
  featured: false,
  active: true,
  is_combo: false,
  combo_activities: [],
  combo_description_en: '',
  combo_description_ar: '',
  combo_original_value: 0,
  highlights_en: [],
  highlights_ar: [],
  itinerary: [],
  reviews: [],
  faq: [],
};

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const inputFocusHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#FF5533';
  e.currentTarget.style.boxShadow = '0 0 0 3px rgba(255, 85, 51, 0.1)';
};

export const inputBlurHandler = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#E5E7EB';
  e.currentTarget.style.boxShadow = 'none';
};
