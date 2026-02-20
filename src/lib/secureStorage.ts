/**
 * Secure Storage Utility
 * Provides encrypted localStorage using Web Crypto API (AES-GCM)
 */

const STORAGE_SALT = 'tamazirtino-secure-storage-v1';
const KEY_ITERATIONS = 100_000; // OWASP recommended minimum for PBKDF2-SHA256
const KEY_LENGTH = 256;
const IV_LENGTH = 12;

let cachedKey: CryptoKey | null = null;
let cachedKeyMaterial: string | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

async function getEncryptionKey(): Promise<CryptoKey> {
  const keyMaterial = `${window.location.origin}:${STORAGE_SALT}`;

  if (cachedKey && cachedKeyMaterial === keyMaterial) {
    return cachedKey;
  }

  const encoder = new TextEncoder();
  const keyMaterialBytes = encoder.encode(keyMaterial);

  const baseKey = await crypto.subtle.importKey(
    'raw',
    keyMaterialBytes,
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey']
  );

  const salt = encoder.encode(STORAGE_SALT);
  const derivedKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: KEY_ITERATIONS,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  );

  cachedKey = derivedKey;
  cachedKeyMaterial = keyMaterial;

  return derivedKey;
}

async function encryptData(data: string): Promise<string> {
  const key = await getEncryptionKey();
  const encoder = new TextEncoder();
  const dataBytes = encoder.encode(data);

  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));

  const encryptedBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    dataBytes
  );

  const combined = new Uint8Array(iv.length + encryptedBuffer.byteLength);
  combined.set(iv, 0);
  combined.set(new Uint8Array(encryptedBuffer), iv.length);

  return arrayBufferToBase64(combined.buffer);
}

async function decryptData(encryptedBase64: string): Promise<string> {
  const key = await getEncryptionKey();

  const combined = new Uint8Array(base64ToArrayBuffer(encryptedBase64));

  const iv = combined.slice(0, IV_LENGTH);
  const encryptedData = combined.slice(IV_LENGTH);

  const decryptedBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    encryptedData
  );

  const decoder = new TextDecoder();
  return decoder.decode(decryptedBuffer);
}

function isCryptoAvailable(): boolean {
  return (
    typeof crypto !== 'undefined' &&
    typeof crypto.subtle !== 'undefined' &&
    typeof crypto.subtle.encrypt === 'function'
  );
}

export async function secureSetItem(key: string, value: unknown): Promise<void> {
  const stringValue = typeof value === 'string' ? value : JSON.stringify(value);

  if (!isCryptoAvailable()) {
    console.warn('[secureStorage] Web Crypto API unavailable, skipping storage for:', key);
    return;
  }

  const encrypted = await encryptData(stringValue);
  localStorage.setItem(key, encrypted);
}

export async function secureGetItem(key: string): Promise<string | null> {
  const stored = localStorage.getItem(key);
  if (!stored) {
    return null;
  }

  if (!isCryptoAvailable()) {
    console.warn('[secureStorage] Web Crypto API unavailable, cannot decrypt:', key);
    return null;
  }

  try {
    return await decryptData(stored);
  } catch {
    // If decryption fails, the stored value is likely from an old unencrypted session.
    // Remove it so it doesn't persist as a plaintext leak.
    localStorage.removeItem(key);
    return null;
  }
}

export async function secureGetItemParsed<T>(key: string): Promise<T | null> {
  const value = await secureGetItem(key);
  if (!value) {
    return null;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

export function secureRemoveItem(key: string): void {
  localStorage.removeItem(key);
}

export function secureClear(): void {
  localStorage.clear();
}

export function secureHasItem(key: string): boolean {
  return localStorage.getItem(key) !== null;
}
