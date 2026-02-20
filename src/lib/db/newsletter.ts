// ============================================================================
// Newsletter Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { NewsletterSubscriber } from '../types';

// GET all subscribers
export async function getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .select('*')
    .order('subscribed_at', { ascending: false });

  if (error) {
    console.error('[getNewsletterSubscribers]', error.message);
    return [];
  }
  return data || [];
}

// Subscribe to newsletter
export async function subscribeToNewsletter(email: string, name?: string): Promise<NewsletterSubscriber | null> {
  // Check if already subscribed
  const { data: existing } = await supabase
    .from('newsletter_subscribers')
    .select('*')
    .eq('email', email.toLowerCase())
    .maybeSingle();

  if (existing) {
    // Re-subscribe if unsubscribed (uses RPC; anon cannot UPDATE directly)
    if (!existing.subscribed) {
      const { data: ok, error } = await supabase.rpc('resubscribe_newsletter', {
        resubscribe_email: email.toLowerCase().trim(),
      });
      if (error) throw error;
      if (ok) return { ...existing, subscribed: true, unsubscribed_at: null } as NewsletterSubscriber;
    }
    return existing;
  }

  // New subscription
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .insert([{ email: email.toLowerCase(), name, subscribed: true }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Unsubscribe from newsletter (uses RPC so anon can unsubscribe without direct UPDATE policy)
export async function unsubscribeFromNewsletter(email: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('unsubscribe_newsletter', {
    unsubscribe_email: email.toLowerCase().trim(),
  });
  if (error) throw error;
  return data === true;
}

// DELETE subscriber
export async function deleteNewsletterSubscriber(id: string): Promise<boolean> {
  const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// Alias for subscribeToNewsletter (backwards compatibility)
export const subscribe = subscribeToNewsletter;

// Alias for getNewsletterSubscribers (backwards compatibility)
export const getSubscribers = getNewsletterSubscribers;

// Alias for deleteNewsletterSubscriber (backwards compatibility)
export const deleteSubscriber = deleteNewsletterSubscriber;
