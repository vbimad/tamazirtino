// ============================================================================
// Notifications Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { AdminNotification, CustomerNotification } from '../types';

// ==================== ADMIN NOTIFICATIONS ====================

// GET admin notifications
export async function getAdminNotifications(): Promise<AdminNotification[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    console.error('[getAdminNotifications]', error.message);
    return [];
  }
  return data || [];
}

// GET unread admin notifications count
export async function getUnreadNotificationsCount(): Promise<number> {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('is_read', false);

  if (error) {
    console.error('[getUnreadNotificationsCount]', error.message);
    return 0;
  }
  return count || 0;
}

// Mark notification as read
export async function markAdminNotificationRead(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', id);

  if (error) throw error;
  return true;
}

// Mark all notifications as read
export async function markAllAdminNotificationsRead(): Promise<boolean> {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('is_read', false);

  if (error) throw error;
  return true;
}

// DELETE notification
export async function deleteAdminNotification(id: string): Promise<boolean> {
  const { error } = await supabase.from('notifications').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// ==================== CUSTOMER NOTIFICATIONS ====================

// GET customer notifications
export async function getCustomerNotifications(email: string): Promise<CustomerNotification[]> {
  const { data, error } = await supabase
    .from('customer_notifications')
    .select('*')
    .eq('customer_email', email)
    .order('created_at', { ascending: false })
    .limit(20);

  if (error) {
    console.error('[getCustomerNotifications]', error.message);
    return [];
  }
  return data || [];
}

// Mark customer notification as read
export async function markCustomerNotificationRead(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('customer_notifications')
    .update({ read: true })
    .eq('id', id);

  if (error) throw error;
  return true;
}

// Mark all customer notifications as read
export async function markAllCustomerNotificationsRead(email: string): Promise<boolean> {
  const { error } = await supabase
    .from('customer_notifications')
    .update({ read: true })
    .eq('customer_email', email)
    .eq('read', false);

  if (error) throw error;
  return true;
}
