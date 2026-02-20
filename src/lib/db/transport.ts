// ============================================================================
// Transport Services Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { TransportService } from '../types';

// Simple cache for transport services
const CACHE_TTL = 30_000; // 30 seconds
const transportCache: { data: TransportService[] | null; timestamp: number; key: string } = { data: null, timestamp: 0, key: '' };

// Clear cache (call after mutations)
export function clearTransportCache() {
  transportCache.data = null;
  transportCache.timestamp = 0;
  transportCache.key = '';
}

// Auto-clear cache on auth sign-out
if (typeof window !== 'undefined') {
  window.addEventListener('tamazirtino:clear-cache', clearTransportCache);
}

// GET all transport services
export async function getTransportServices(active?: boolean, limit?: number): Promise<TransportService[]> {
  const cacheKey = JSON.stringify({ active, limit });

  // Return cached data if valid
  if (transportCache.data && transportCache.key === cacheKey && Date.now() - transportCache.timestamp < CACHE_TTL) {
    return transportCache.data;
  }

  let query = supabase
    .from('transport_services')
    .select('*')
    .order('title_en', { ascending: true });

  if (active !== undefined) {
    query = query.eq('is_active', active);
  }

  if (limit !== undefined && limit > 0) {
    query = query.limit(limit);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getTransportServices]', error.message);
    return [];
  }

  // Cache the result
  transportCache.data = data || [];
  transportCache.timestamp = Date.now();
  transportCache.key = cacheKey;

  return data || [];
}

// GET transport service by ID
export async function getTransportServiceById(id: string): Promise<TransportService | null> {
  const { data, error } = await supabase
    .from('transport_services')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getTransportServiceById]', error.message);
    return null;
  }
  return data;
}

// CREATE transport service
export async function createTransportService(service: Omit<TransportService, 'id' | 'created_at'>): Promise<void> {
  const promise = supabase.from('transport_services').insert([service]);
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Create timed out')), 15_000)
  );

  const result = await Promise.race([promise, timeout]);
  const { error } = result as { error: { message: string } | null };
  if (error) throw new Error(error.message);
  clearTransportCache();
}

// UPDATE transport service
export async function updateTransportService(id: string, service: Partial<TransportService>): Promise<void> {
  // Strip read-only fields before sending to DB
  const { id: _id, created_at: _ca, ...cleanPayload } = service as Partial<TransportService> & { created_at?: string }; // eslint-disable-line @typescript-eslint/no-unused-vars

  const promise = supabase.from('transport_services').update(cleanPayload).eq('id', id);
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Update timed out')), 15_000)
  );

  const result = await Promise.race([promise, timeout]);
  const { error } = result as { error: { message: string } | null };
  if (error) throw new Error(error.message);
  clearTransportCache();
}

// DELETE transport service
export async function deleteTransportService(id: string): Promise<boolean> {
  const { error } = await supabase.from('transport_services').delete().eq('id', id);
  if (error) throw error;
  clearTransportCache();
  return true;
}
