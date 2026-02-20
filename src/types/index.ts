// ============================================================================
// Tamazirtino — Master Type Definitions (Single Source of Truth)
// ============================================================================

// ---------------------------------------------------------------------------
// Shared enums / union types
// ---------------------------------------------------------------------------

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';
export type PaymentMethod = 'paypal' | 'cash' | 'bank_transfer';
export type DurationUnit = 'hours' | 'days';
export type BlogPostStatus = 'draft' | 'published';
export type CouponType = 'percentage' | 'fixed';
export type Language = 'en' | 'ar' | 'fr';
export type NotificationType = 'new_booking' | 'booking_status' | 'new_subscriber' | 'new_testimonial' | 'system';

export type DiscoverSectionType =
  | 'things_agadir'      // Top things to do in Agadir
  | 'top_destinations'   // Top destinations
  | 'top_categories'     // Top categories
  | 'attractions_agadir' // Top attractions in Agadir
  | 'experiences_beach'  // Experiences in Agadir Beach
  | 'tours_morocco'      // Tours in Morocco
  | 'things_morocco';    // Things to do in Morocco

// ---------------------------------------------------------------------------
// 1. City
// ---------------------------------------------------------------------------
export interface City {
  id: string;
  name_en: string;
  name_ar: string;
  slug: string;
  image?: string;
  services?: string[];
  rating?: number;
  tours_count?: number;
  description_en?: string;
  description_ar?: string;
  featured?: boolean;
  is_active?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 2. Destination
// ---------------------------------------------------------------------------
export interface Destination {
  id: string;
  name_en: string;
  name_ar: string;
  slug: string;
  image?: string;
  description_en?: string;
  description_ar?: string;
  city_id?: string;
  activities_count?: number;
  reviews_count?: number;
  travelers_count?: number;
  rating?: number;
  featured?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 3. Tour
// ---------------------------------------------------------------------------
export interface Tour {
  id: string;
  title_en: string;
  title_ar: string;
  slug: string;
  description_en?: string;
  description_ar?: string;
  price: number;
  original_price?: number;
  duration?: string | number;
  duration_unit?: DurationUnit;
  image?: string;
  images?: string[];
  gallery?: string[];
  // Includes/excludes - supports both formats
  includes?: string[];
  includes_en?: string[];
  includes_ar?: string[];
  excludes?: string[];
  excludes_en?: string[];
  excludes_ar?: string[];
  city_id?: string;
  city?: City;
  badge?: string;
  rating?: number;
  reviews_count?: number;
  featured?: boolean;
  active?: boolean;
  max_capacity?: number;
  is_combo?: boolean;
  combo_activities?: string[];
  combo_description_en?: string;
  combo_description_ar?: string;
  combo_original_value?: number;

  // Tour highlights
  highlights_en?: string[];
  highlights_ar?: string[];

  // Itinerary - array of steps
  itinerary?: Array<{
    time?: string;
    title_en?: string;
    title_ar?: string;
    description_en?: string;
    description_ar?: string;
    icon?: string;
  }>;

  // Reviews - array of review objects
  reviews?: Array<{
    name?: string;
    country?: string;
    country_flag?: string;
    rating?: number;
    date?: string;
    text_en?: string;
    text_ar?: string;
  }>;

  // FAQ - array of question/answer pairs
  faq?: Array<{
    question_en?: string;
    question_ar?: string;
    answer_en?: string;
    answer_ar?: string;
  }>;

  order_index?: number;
  created_at?: string;
  updated_at?: string;
}

// ---------------------------------------------------------------------------
// 4. Category
// ---------------------------------------------------------------------------
export interface Category {
  id: string;
  name_en: string;
  name_ar: string;
  slug: string;
  image?: string;
  description_en?: string;
  description_ar?: string;
  icon?: string;
  tours_count?: number;
  order_index?: number;
  is_active?: boolean;
  featured?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 5. Attraction
// ---------------------------------------------------------------------------
export interface Attraction {
  id: string;
  name_en: string;
  name_ar: string;
  slug: string;
  image?: string;
  images?: string[];
  badge?: string;
  rating?: number;
  reviews_count?: number;
  price?: number;
  entry_fee?: number;
  category_id?: string;
  category?: Category;
  city_id?: string;
  city?: City;
  description_en?: string;
  description_ar?: string;
  location?: string;
  opening_hours?: string;
  featured?: boolean;
  is_active?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 6. Transport Service
// ---------------------------------------------------------------------------
export interface TransportService {
  id: string;
  title_en: string;
  title_ar: string;
  slug?: string;
  image?: string;
  type?: 'airport_transfer' | 'intercity' | 'private_car' | 'shared_shuttle';
  origin_en?: string;
  origin_ar?: string;
  destination_en?: string;
  destination_ar?: string;
  description_en?: string;
  description_ar?: string;
  price?: number;
  price_per_km?: number;
  base_price?: number;
  duration_minutes?: number;
  max_passengers?: number;
  capacity?: number;
  vehicle_type?: string;
  vehicle_type_en?: string;
  vehicle_type_ar?: string;
  is_active?: boolean;
  featured?: boolean;
  rating?: number;
  reviews_count?: number;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 7. Booking
// ---------------------------------------------------------------------------
export interface Booking {
  id: string;
  tour_id: string;
  tour?: Tour;
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  date: string;
  time?: string;
  time_slot?: string;
  adults: number;
  children?: number;
  total_price: number;
  currency?: string;
  status: BookingStatus;
  payment_status?: PaymentStatus;
  payment_method?: PaymentMethod;
  payment_id?: string;
  coupon_code?: string;
  discount_amount?: number;
  special_requests?: string;
  hotel_pickup?: boolean;
  hotel_name?: string;
  hotel_address?: string;
  room_number?: string;
  admin_notes?: string;
  created_at?: string;
  updated_at?: string;
}

// ---------------------------------------------------------------------------
// 8. Coupon
// ---------------------------------------------------------------------------
export interface Coupon {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  min_order?: number;
  max_discount?: number;
  usage_limit?: number;
  usage_count: number;
  valid_from: string;
  valid_until: string;
  active: boolean;
  tour_ids?: string[];
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 9. CouponUsage
// ---------------------------------------------------------------------------
export interface CouponUsage {
  id: string;
  coupon_id: string;
  booking_id: string;
  customer_email: string;
  used_at: string;
}

// ---------------------------------------------------------------------------
// 10. BlogPost
// ---------------------------------------------------------------------------
export interface BlogPost {
  id: string;
  title_en: string;
  title_ar: string;
  slug: string;
  content_en?: string;
  content_ar?: string;
  excerpt_en?: string;
  excerpt_ar?: string;
  image?: string;
  cover_image?: string;
  author?: string;
  tags?: string[];
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string[];
  status: BlogPostStatus;
  views?: number;
  created_at?: string;
  updated_at?: string;
  published_at?: string;
}

// ---------------------------------------------------------------------------
// 11. Testimonial
// ---------------------------------------------------------------------------
export interface Testimonial {
  id: string;
  name: string;
  email?: string;
  location?: string;
  country?: string;
  rating: number;
  content?: string;
  testimonial_en?: string;
  testimonial_ar?: string;
  tour_id?: string;
  avatar?: string;
  featured?: boolean;
  approved?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 12. SiteSetting
// ---------------------------------------------------------------------------
export interface SiteSetting {
  id: string;
  key: string;
  value: string | number | boolean | null | Record<string, unknown> | unknown[];
  updated_at: string;
}

// ---------------------------------------------------------------------------
// 13. NewsletterSubscriber
// ---------------------------------------------------------------------------
export interface NewsletterSubscriber {
  id: string;
  email: string;
  name?: string;
  subscribed?: boolean;
  subscribed_at?: string;
  unsubscribed_at?: string;
}

// ---------------------------------------------------------------------------
// 14. BookingSetting
// ---------------------------------------------------------------------------
export interface BookingSetting {
  id: string;
  key: string;
  value: string | number | boolean | null | Record<string, unknown> | unknown[];
  updated_at: string;
}

// ---------------------------------------------------------------------------
// 15. PromoPopupSetting
// ---------------------------------------------------------------------------
export interface PromoPopupSetting {
  id: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  image?: string;
  discount_code?: string;
  active: boolean;
  show_delay: number;
  created_at: string;
  updated_at: string;
}

// ---------------------------------------------------------------------------
// 16. GalleryItem
// ---------------------------------------------------------------------------
export interface GalleryItem {
  id: string;
  url?: string;
  image?: string;
  title_en?: string;
  title_ar?: string;
  description_en?: string;
  description_ar?: string;
  category?: string;
  sort_order?: number;
  active?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 17. Notification
// ---------------------------------------------------------------------------
export interface Notification {
  id: string;
  type: NotificationType;
  title_en: string;
  title_ar: string;
  message_en: string;
  message_ar: string;
  link?: string;
  is_read?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 18. AdminNotification (extended notification for admin dashboard)
// ---------------------------------------------------------------------------
export type AdminNotificationType = 'new_booking' | 'booking_cancelled' | 'booking_confirmed' | 'new_review' | 'system';

export interface AdminNotification {
  id: string;
  type: AdminNotificationType;
  title_en: string;
  title_ar: string;
  message_en: string;
  message_ar: string;
  is_read: boolean;
  booking_id?: string;
  created_at: string;
}

// ---------------------------------------------------------------------------
// 19. CustomerNotification (customer-facing notifications)
// ---------------------------------------------------------------------------
export type CustomerNotificationType =
  | 'booking_confirmed'
  | 'booking_cancelled'
  | 'booking_completed'
  | 'welcome'
  | 'promo';

export interface CustomerNotification {
  id: string;
  type: CustomerNotificationType;
  customer_email?: string;
  title_en: string;
  title_ar: string;
  message_en: string;
  message_ar: string;
  read?: boolean;
  created_at?: string;
}

// ---------------------------------------------------------------------------
// 20. Partner
// ---------------------------------------------------------------------------
export interface Partner {
  id: string;
  created_at?: string;
  name: string;
  logo: string;
  website?: string;
  sort_order?: number;
  active?: boolean;
}

// ---------------------------------------------------------------------------
// 21. DiscoverItem
// ---------------------------------------------------------------------------
export interface DiscoverItem {
  id: string;
  created_at?: string;
  title_en: string;
  title_ar: string;
  description_en?: string;
  description_ar?: string;
  image?: string;
  link?: string;
  section_type: DiscoverSectionType;
  sort_order?: number;
  active?: boolean;
}

// ---------------------------------------------------------------------------
// 22. PopularPlace
// ---------------------------------------------------------------------------
export interface PopularPlace {
  id: string;
  created_at?: string;
  name_en: string;
  name_ar: string;
  description_en?: string;
  description_ar?: string;
  image?: string;
  city_id?: string;
  rating?: number;
  sort_order?: number;
  active?: boolean;
}

// ---------------------------------------------------------------------------
// 23. GroupBooking
// ---------------------------------------------------------------------------
export type GroupBookingStatus = 'pending' | 'confirmed' | 'cancelled';
export type BudgetRange = 'under_500' | '500_1000' | '1000_2000' | '2000_plus';

export interface GroupBooking {
  id: string;
  // Supports both naming conventions
  group_name?: string;
  contact_name?: string;
  contact_person?: string;
  contact_email?: string;
  email?: string;
  contact_phone?: string;
  phone?: string;
  group_size?: number;
  number_of_people?: number;
  preferred_tour_id?: string;
  preferred_date?: string;
  message?: string;
  special_requests?: string;
  budget_range?: BudgetRange;
  // Payment fields
  total_price?: number;
  currency?: string;
  payment_method?: 'paypal' | 'cash';
  payment_status?: 'pending' | 'paid' | 'refunded';
  payment_id?: string;
  discount_percent?: number;
  discount_amount?: number;
  status: GroupBookingStatus;
  created_at?: string;
  updated_at?: string;
}

// ---------------------------------------------------------------------------
// 24. TransportBooking
// ---------------------------------------------------------------------------
export type TransportBookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface TransportBooking {
  id: string;
  booking_reference: string;
  transport_service_id?: string;
  transport_service?: TransportService;
  // Route info
  pickup_location: string;
  dropoff_location: string;
  // Schedule
  pickup_date: string;
  pickup_time: string;
  // Passengers & Pricing
  passengers: number;
  price_gbp: number;
  price_eur: number;
  currency_paid: 'GBP' | 'EUR';
  total_paid: number;
  // Customer info
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  flight_number?: string;
  special_requests?: string;
  // Status
  status: TransportBookingStatus;
  admin_notes?: string;
  created_at: string;
  updated_at: string;
}
