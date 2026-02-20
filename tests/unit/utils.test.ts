import { describe, it, expect } from 'vitest';
import { formatDate, withTimeout, withRetry } from '@/lib/utils';

// ---------------------------------------------------------------------------
// formatDate
// ---------------------------------------------------------------------------
describe('formatDate', () => {
  it('returns "-" for falsy input', () => {
    expect(formatDate('')).toBe('-');
    // @ts-expect-error testing runtime falsy
    expect(formatDate(null)).toBe('-');
    // @ts-expect-error testing runtime falsy
    expect(formatDate(undefined)).toBe('-');
  });

  it('formats a valid ISO date with default locale', () => {
    const result = formatDate('2025-06-15T00:00:00Z');
    // Default locale is en-US, month: 'short'
    expect(result).toContain('Jun');
    expect(result).toContain('15');
    expect(result).toContain('2025');
  });

  it('respects a custom locale', () => {
    const result = formatDate('2025-01-01', 'fr-FR');
    // French locale: "1 janv. 2025" (format varies by env, just check year)
    expect(result).toContain('2025');
  });

  it('respects custom options', () => {
    const result = formatDate('2025-03-05', 'en-US', { year: 'numeric', month: 'long' });
    expect(result).toContain('March');
    expect(result).toContain('2025');
  });
});

// ---------------------------------------------------------------------------
// withTimeout
// ---------------------------------------------------------------------------
describe('withTimeout', () => {
  it('resolves when the promise finishes before timeout', async () => {
    const fast = new Promise<string>((r) => setTimeout(() => r('ok'), 10));
    await expect(withTimeout(fast, 500)).resolves.toBe('ok');
  });

  it('rejects when the promise exceeds timeout', async () => {
    const slow = new Promise<string>((r) => setTimeout(() => r('late'), 5000));
    await expect(withTimeout(slow, 50)).rejects.toThrow('timed out');
  });

  it('uses a custom timeout message', async () => {
    const slow = new Promise<string>((r) => setTimeout(() => r('late'), 5000));
    await expect(withTimeout(slow, 50, 'custom timeout')).rejects.toThrow('custom timeout');
  });
});

// ---------------------------------------------------------------------------
// withRetry
// ---------------------------------------------------------------------------
describe('withRetry', () => {
  it('returns on first success', async () => {
    const fn = vi.fn().mockResolvedValue('ok');
    const result = await withRetry(fn, 2, 10);
    expect(result).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('retries on failure then succeeds', async () => {
    const fn = vi.fn()
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce('ok');
    const result = await withRetry(fn, 1, 10);
    expect(result).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('throws after all retries exhausted', async () => {
    const fn = vi.fn().mockRejectedValue(new Error('always fails'));
    await expect(withRetry(fn, 2, 10)).rejects.toThrow('always fails');
    expect(fn).toHaveBeenCalledTimes(3); // initial + 2 retries
  });
});
