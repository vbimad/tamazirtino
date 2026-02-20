// ============================================================================
// Storage Operations - Camel Pattern
// ============================================================================

import { supabase } from '../client';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];

function validateImageFile(file: File): void {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error(`File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB (max 5MB)`);
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error(`Invalid file type: ${file.type}. Allowed: JPEG, PNG, WebP, GIF, SVG`);
  }
}

// Upload image to Supabase Storage
export async function uploadImage(
  file: File,
  bucket = 'images',
  folder = ''
): Promise<string> {
  validateImageFile(file);

  // Generate unique filename
  const timestamp = Date.now();
  const randomStr = Math.random().toString(36).substring(2, 8);
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const filename = `${timestamp}-${randomStr}.${extension}`;

  // Build path
  const path = folder ? `${folder}/${filename}` : filename;

  // Upload file
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) throw error;

  // Get public URL
  const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(data.path);

  return urlData.publicUrl;
}

// Delete image from Supabase Storage
export async function deleteImage(url: string, bucket = 'images'): Promise<boolean> {
  try {
    // Extract path from URL
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    const bucketIndex = pathParts.indexOf(bucket);
    if (bucketIndex === -1) return false;

    const filePath = pathParts.slice(bucketIndex + 1).join('/');

    const { error } = await supabase.storage.from(bucket).remove([filePath]);
    if (error) throw error;

    return true;
  } catch {
    return false;
  }
}

// Upload multiple images
export async function uploadImages(
  files: File[],
  bucket = 'images',
  folder = ''
): Promise<string[]> {
  const urls: string[] = [];

  for (const file of files) {
    try {
      const url = await uploadImage(file, bucket, folder);
      urls.push(url);
    } catch (error) {
      console.error('[uploadImages] Failed to upload:', file.name, error);
    }
  }

  return urls;
}
