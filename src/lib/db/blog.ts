// ============================================================================
// Blog Database Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';
import type { BlogPost } from '../types';

// Simple cache for blog posts
const blogCache: { data: BlogPost[] | null; timestamp: number; key: string } = { data: null, timestamp: 0, key: '' };
const CACHE_TTL = 2 * 60 * 1000; // 2 minutes

// Clear cache (call after mutations or auth changes)
export function clearBlogCache() {
  blogCache.data = null;
  blogCache.timestamp = 0;
  blogCache.key = '';
}

// Auto-clear cache on auth sign-out
if (typeof window !== 'undefined') {
  window.addEventListener('tamazirtino:clear-cache', clearBlogCache);
}

// GET all blog posts
export async function getBlogPosts(status?: 'draft' | 'published'): Promise<BlogPost[]> {
  const cacheKey = JSON.stringify({ status: status || 'all' });

  // Return cached data if valid
  if (blogCache.data && blogCache.key === cacheKey && Date.now() - blogCache.timestamp < CACHE_TTL) {
    return blogCache.data;
  }

  let query = supabase
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('[getBlogPosts]', error.message);
    return [];
  }

  // Cache the result
  blogCache.data = data || [];
  blogCache.timestamp = Date.now();
  blogCache.key = cacheKey;

  return data || [];
}

// GET blog post by slug
export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error('[getBlogPostBySlug]', error.message);
    return null;
  }

  // Increment views atomically (fire and forget)
  // Uses an RPC function to avoid read-then-write race condition.
  // If the RPC doesn't exist yet, falls back to non-atomic update.
  // To create the RPC, run:
  //   CREATE OR REPLACE FUNCTION increment_blog_views(post_id uuid)
  //   RETURNS void AS $$
  //     UPDATE blog_posts SET views = COALESCE(views, 0) + 1 WHERE id = post_id;
  //   $$ LANGUAGE sql SECURITY DEFINER;
  if (data) {
    (async () => {
      try {
        const { error: rpcErr } = await supabase
          .rpc('increment_blog_views', { post_id: data.id });
        if (rpcErr) {
          // Fallback: non-atomic increment (acceptable for low-traffic blogs)
          await supabase
            .from('blog_posts')
            .update({ views: (data.views || 0) + 1 })
            .eq('id', data.id);
        }
      } catch {
        // ignore view increment failures
      }
    })();
  }

  return data;
}

// GET blog post by ID
export async function getBlogPostById(id: string): Promise<BlogPost | null> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('[getBlogPostById]', error.message);
    return null;
  }
  return data;
}

// CREATE blog post
export async function createBlogPost(post: Omit<BlogPost, 'id' | 'created_at'>): Promise<BlogPost> {
  const { data, error } = await supabase
    .from('blog_posts')
    .insert([post])
    .select()
    .single();

  if (error) throw error;
  clearBlogCache();
  return data;
}

// UPDATE blog post
export async function updateBlogPost(id: string, post: Partial<BlogPost>): Promise<BlogPost> {
  const { data, error } = await supabase
    .from('blog_posts')
    .update({ ...post, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  clearBlogCache();
  return data;
}

// DELETE blog post
export async function deleteBlogPost(id: string): Promise<boolean> {
  const { error } = await supabase.from('blog_posts').delete().eq('id', id);
  if (error) throw error;
  clearBlogCache();
  return true;
}

// GET recent blog posts
export async function getRecentBlogPosts(limit = 3): Promise<BlogPost[]> {
  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[getRecentBlogPosts]', error.message);
    return [];
  }
  return data || [];
}
