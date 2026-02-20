// ============================================================================
// Coupons Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { Coupon } from '../types';

// GET all coupons
export async function getCoupons(): Promise<Coupon[]> {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[getCoupons]', error.message);
    return [];
  }
  return data || [];
}

// GET coupon by code
export async function getCouponByCode(code: string): Promise<Coupon | null> {
  const { data, error } = await supabase
    .from('coupons')
    .select('*')
    .eq('code', code.toUpperCase())
    .eq('active', true)
    .maybeSingle();

  if (error) {
    console.error('[getCouponByCode]', error.message);
    return null;
  }
  return data;
}

// Validate coupon
export async function validateCoupon(code: string, orderAmount: number, tourId?: string): Promise<{ valid: boolean; coupon?: Coupon; error?: string }> {
  const coupon = await getCouponByCode(code);

  if (!coupon) {
    return { valid: false, error: 'Invalid coupon code' };
  }

  const now = new Date();
  const validFrom = new Date(coupon.valid_from);
  const validUntil = new Date(coupon.valid_until);

  if (now < validFrom || now > validUntil) {
    return { valid: false, error: 'Coupon has expired' };
  }

  if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) {
    return { valid: false, error: 'Coupon usage limit reached' };
  }

  if (coupon.min_order && orderAmount < coupon.min_order) {
    return { valid: false, error: `Minimum order amount is ${coupon.min_order}` };
  }

  if (coupon.tour_ids && coupon.tour_ids.length > 0 && tourId) {
    if (!coupon.tour_ids.includes(tourId)) {
      return { valid: false, error: 'Coupon not valid for this tour' };
    }
  }

  return { valid: true, coupon };
}

// Record coupon usage
export async function recordCouponUsage(couponId: string): Promise<boolean> {
  // Primary path: atomic RPC increment (no race condition)
  const { error } = await supabase.rpc('increment_coupon_usage', { coupon_id: couponId });

  if (!error) {
    return true;
  }

  // Fallback: read-then-write (WARNING: this path has a race condition —
  // two concurrent requests may read the same usage_count and both write
  // count+1 instead of count+2. This is only used when the RPC function
  // is unavailable, e.g. during initial setup before migrations run.)
  console.warn(
    '[recordCouponUsage] RPC increment_coupon_usage failed, falling back to read-then-write.',
    'This fallback is NOT atomic and may under-count usage in concurrent scenarios.',
    error.message,
  );

  const { data: coupon } = await supabase
    .from('coupons')
    .select('usage_count')
    .eq('id', couponId)
    .maybeSingle();

  if (coupon) {
    const { error: updateError } = await supabase
      .from('coupons')
      .update({ usage_count: (coupon.usage_count || 0) + 1 })
      .eq('id', couponId);

    if (updateError) {
      console.error('[recordCouponUsage] Fallback update failed:', updateError.message);
      return false;
    }
  }

  return true;
}

// CREATE coupon
export async function createCoupon(coupon: Omit<Coupon, 'id' | 'created_at'>): Promise<Coupon> {
  const { data, error } = await supabase
    .from('coupons')
    .insert([{ ...coupon, code: coupon.code.toUpperCase() }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// UPDATE coupon
export async function updateCoupon(id: string, coupon: Partial<Coupon>): Promise<Coupon> {
  const updateData = { ...coupon };
  if (updateData.code) {
    updateData.code = updateData.code.toUpperCase();
  }

  const { data, error } = await supabase
    .from('coupons')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// DELETE coupon
export async function deleteCoupon(id: string): Promise<boolean> {
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw error;
  return true;
}
