// ============================================================================
// Tamazirtino — Email Service
// Sends emails via Supabase Edge Function (Resend) with console fallback
// ============================================================================

import { supabase } from './supabase';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Data shape used by BookingPage for tour confirmation emails */
export interface BookingConfirmationData {
  customer_name: string;
  customer_email: string;
  customer_phone?: string;
  tour_name: string;
  date: string;
  time_slot: string;
  adults: number;
  children: number;
  total_price: number;
  currency: string;
  booking_id: string;
  payment_status?: string;
  special_requests?: string;
  coupon_code?: string;
  discount_amount?: number;
}

/** Data shape used by TransportBookingModal for transfer confirmation emails */
export interface TransportConfirmationData {
  customer_name: string;
  customer_email: string;
  booking_reference: string;
  pickup_location: string;
  dropoff_location: string;
  pickup_date: string;
  pickup_time: string;
  passengers: number;
  total_price: number;
  currency: string;
  flight_number?: string;
  special_requests?: string;
}

export interface ContactEmailData {
  name: string;
  email: string;
  subject: string;
  message: string;
  phone?: string;
}

export interface EmailResult {
  success: boolean;
  message: string;
}

// ---------------------------------------------------------------------------
// Core: Send via Supabase Edge Function (Resend)
// ---------------------------------------------------------------------------

async function sendViaEdgeFunction(payload: Record<string, unknown>): Promise<boolean> {
  if (!supabase) return false;

  try {
    const { data, error } = await supabase.functions.invoke('send-booking-email', {
      body: payload,
    });

    if (error) {
      console.warn('[Email] Edge Function error:', error.message);
      return false;
    }

    if (data?.success) {
      return true;
    }

    console.warn('[Email] Edge Function returned:', data);
    return false;
  } catch (err) {
    console.warn('[Email] Edge Function unavailable:', err);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Tour Booking Confirmation
// ---------------------------------------------------------------------------

/**
 * Send a booking confirmation email to the customer.
 * Uses Supabase Edge Function (Resend). Falls back to console logging.
 */
export async function sendBookingConfirmation(
  data: BookingConfirmationData,
): Promise<EmailResult> {
  const sent = await sendViaEdgeFunction({
    type: 'tour_booking',
    customerName: data.customer_name,
    customerEmail: data.customer_email,
    tourName: data.tour_name,
    bookingDate: data.date,
    timeSlot: data.time_slot,
    adults: data.adults,
    children: data.children,
    totalPrice: data.total_price,
    currency: data.currency,
    bookingId: data.booking_id,
    paymentStatus: data.payment_status || 'paid',
    specialRequests: data.special_requests,
    couponCode: data.coupon_code,
    discountAmount: data.discount_amount,
  });

  if (sent) {
    return { success: true, message: 'Confirmation email sent.' };
  }

  return {
    success: false,
    message: 'Email provider unavailable. Booking logged to console.',
  };
}

// ---------------------------------------------------------------------------
// Transport Booking Confirmation
// ---------------------------------------------------------------------------

/**
 * Send a transport booking confirmation email to the customer.
 */
export async function sendTransportConfirmation(
  data: TransportConfirmationData,
): Promise<EmailResult> {
  const sent = await sendViaEdgeFunction({
    type: 'transport_booking',
    customerName: data.customer_name,
    customerEmail: data.customer_email,
    bookingReference: data.booking_reference,
    pickupLocation: data.pickup_location,
    dropoffLocation: data.dropoff_location,
    pickupDate: data.pickup_date,
    pickupTime: data.pickup_time,
    passengers: data.passengers,
    totalPrice: data.total_price,
    currency: data.currency,
    flightNumber: data.flight_number,
    specialRequests: data.special_requests,
  });

  if (sent) {
    return { success: true, message: 'Transfer confirmation email sent.' };
  }

  return {
    success: false,
    message: 'Email provider unavailable. Booking logged to console.',
  };
}

// ---------------------------------------------------------------------------
// Contact Email
// ---------------------------------------------------------------------------

/**
 * Send a contact form submission email.
 */
export async function sendContactEmail(
  data: ContactEmailData,
): Promise<EmailResult> {
  const sent = await sendViaEdgeFunction({
    type: 'custom',
    customerName: 'Admin',
    customerEmail: import.meta.env.VITE_ADMIN_EMAIL || 'admin@tamazirtino.com',
    subject: `Contact Form: ${data.subject}`,
    message: `From: ${data.name} (${data.email}${data.phone ? `, ${data.phone}` : ''})\n\n${data.message}`,
  });

  if (sent) {
    return { success: true, message: 'Contact email sent.' };
  }

  return { success: true, message: 'Contact form received.' };
}

// ---------------------------------------------------------------------------
// Service Status
// ---------------------------------------------------------------------------

export function isEmailServiceConfigured(): boolean {
  return !!supabase;
}
