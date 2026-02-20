import type { Tour, Coupon } from '../../types';

/** Translation helper from SettingsContext */
export type TFn = (en: string, ar: string, fr?: string) => string;

/** Format price helper from SettingsContext */
export type FormatPriceFn = (amount: number) => string;

// ---------------------------------------------------------------------------
// Step Indicator
// ---------------------------------------------------------------------------
export interface BookingStepIndicatorProps {
  currentStep: number;
  t: TFn;
}

// ---------------------------------------------------------------------------
// Tour Gallery (sidebar)
// ---------------------------------------------------------------------------
export interface BookingTourGalleryProps {
  tour: Tour;
  language: string;
}

// ---------------------------------------------------------------------------
// Availability Calendar
// ---------------------------------------------------------------------------
export interface BookingAvailabilityCalendarProps {
  tourId: string;
  maxCapacity: number;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  t: TFn;
  language: string;
}

// ---------------------------------------------------------------------------
// Step 1: Tour summary + date/time/guests
// ---------------------------------------------------------------------------
export interface BookingTourStepProps {
  tour: Tour;
  title: string;
  cityName: string;
  date: string;
  setDate: (d: string) => void;
  timeSlot: string;
  setTimeSlot: (s: string) => void;
  adults: number;
  setAdults: (n: number) => void;
  children: number;
  setChildren: (n: number) => void;
  errors: Record<string, string>;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  validateStep1: () => boolean;
  goToStep: (step: number) => void;
  t: TFn;
  language: string;
  formatPrice: FormatPriceFn;
}

// ---------------------------------------------------------------------------
// Step 2: Customer details
// ---------------------------------------------------------------------------
export interface BookingDetailsStepProps {
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  specialRequests: string;
  setSpecialRequests: (v: string) => void;
  hotelPickup: boolean;
  setHotelPickup: (v: boolean) => void;
  hotelName: string;
  setHotelName: (v: string) => void;
  hotelAddress: string;
  setHotelAddress: (v: string) => void;
  roomNumber: string;
  setRoomNumber: (v: string) => void;
  errors: Record<string, string>;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  validateStep2: () => boolean;
  goToStep: (step: number) => void;
  t: TFn;
}

// ---------------------------------------------------------------------------
// Step 3: Coupon
// ---------------------------------------------------------------------------
export interface BookingCouponStepProps {
  tour: Tour;
  couponCode: string;
  setCouponCode: (v: string) => void;
  coupon: Coupon | null;
  couponMessage: string;
  couponLoading: boolean;
  handleValidateCoupon: () => void;
  handleRemoveCoupon: () => void;
  adults: number;
  children: number;
  subtotal: number;
  discount: number;
  totalPrice: number;
  goToStep: (step: number) => void;
  t: TFn;
  formatPrice: FormatPriceFn;
}

// ---------------------------------------------------------------------------
// Step 4: Payment
// ---------------------------------------------------------------------------
export interface BookingPaymentStepProps {
  tour: Tour;
  title: string;
  date: string;
  timeSlot: string;
  adults: number;
  children: number;
  name: string;
  email: string;
  hotelPickup: boolean;
  hotelName: string;
  hotelAddress: string;
  roomNumber: string;
  subtotal: number;
  discount: number;
  totalPrice: number;
  coupon: Coupon | null;
  paymentMethod: 'paypal' | 'cash';
  setPaymentMethod: (m: 'paypal' | 'cash') => void;
  submitting: boolean;
  paymentError: string;
  setPaymentError: (v: string) => void;
  handlePaymentSuccess: (paymentId: string) => Promise<void>;
  handleCashPayment: () => Promise<void>;
  goToStep: (step: number) => void;
  t: TFn;
  formatPrice: FormatPriceFn;
  currency: string;
}

// ---------------------------------------------------------------------------
// Step 5: Confirmation
// ---------------------------------------------------------------------------
export interface BookingConfirmationProps {
  tour: Tour;
  title: string;
  date: string;
  timeSlot: string;
  adults: number;
  children: number;
  name: string;
  email: string;
  phone: string;
  hotelPickup: boolean;
  hotelName: string;
  hotelAddress: string;
  roomNumber: string;
  totalPrice: number;
  discount: number;
  coupon: Coupon | null;
  paymentMethod: 'paypal' | 'cash';
  bookingRef: string;
  t: TFn;
  formatPrice: FormatPriceFn;
}

// ---------------------------------------------------------------------------
// Sidebar
// ---------------------------------------------------------------------------
export interface BookingSidebarProps {
  tour: Tour;
  title: string;
  cityName: string;
  adults: number;
  children: number;
  discount: number;
  totalPrice: number;
  language: string;
  t: TFn;
  formatPrice: FormatPriceFn;
}
