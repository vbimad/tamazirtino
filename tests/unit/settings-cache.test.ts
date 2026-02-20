import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockSupabase = vi.hoisted(() => {
  let nextResponse: any = { data: null, error: null };
  const builder: Record<string, any> = {};
  const chainMethods = [
    'select', 'insert', 'update', 'upsert', 'delete',
    'eq', 'neq', 'order', 'limit', 'range', 'filter', 'match',
  ];
  for (const m of chainMethods) {
    builder[m] = vi.fn().mockImplementation(() => builder);
  }
  builder.then = (resolve: any) => { resolve(nextResponse); return Promise.resolve(nextResponse); };
  builder.single = vi.fn().mockImplementation(() => Promise.resolve(nextResponse));
  builder.maybeSingle = vi.fn().mockImplementation(() => Promise.resolve(nextResponse));

  return {
    from: vi.fn().mockReturnValue(builder),
    auth: { onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }) },
    __builder: builder,
    __mockData(data: any) { nextResponse = { data, error: null }; },
    __mockError(msg: string) { nextResponse = { data: null, error: { message: msg } }; },
    __mockResponse(r: any) { nextResponse = { data: null, error: null, ...r }; },
  };
});

vi.mock('@/lib/client', () => ({ supabase: mockSupabase }));

import {
  getSiteSettings,
  getAdminSiteSettings,
  updateSiteSetting,
  clearSettingsCache,
} from '@/lib/db/settings';

const fakeRows = [
  { key: 'site_name', value: '"Tamazirtino"' },
  { key: 'default_currency', value: '"EUR"' },
  { key: 'chatbot_api_key', value: '"sk-secret-123"' },
];

beforeEach(() => {
  clearSettingsCache();
  vi.clearAllMocks();
});

describe('getSiteSettings (public)', () => {
  it('returns key-value settings excluding sensitive keys', async () => {
    mockSupabase.__mockData(fakeRows);
    const settings = await getSiteSettings();

    expect(settings).toHaveProperty('site_name', 'Tamazirtino');
    expect(settings).toHaveProperty('default_currency', 'EUR');
    expect(settings).not.toHaveProperty('chatbot_api_key');
  });

  it('caches results on second call', async () => {
    mockSupabase.__mockData(fakeRows);
    await getSiteSettings();

    mockSupabase.from.mockClear();
    const settings = await getSiteSettings();
    expect(settings).toHaveProperty('site_name');
    expect(mockSupabase.from).not.toHaveBeenCalled();
  });

  it('returns empty object on error with no prior cache', async () => {
    mockSupabase.__mockError('network error');
    const result = await getSiteSettings();
    expect(result).toEqual({});
  });

  it('parses JSON values correctly', async () => {
    mockSupabase.__mockData([
      { key: 'number_val', value: '42' },
      { key: 'bool_val', value: 'true' },
      { key: 'string_val', value: '"hello"' },
      { key: 'raw_string', value: 'not-json' },
    ]);
    const settings = await getSiteSettings();
    expect(settings.number_val).toBe(42);
    expect(settings.bool_val).toBe(true);
    expect(settings.string_val).toBe('hello');
    expect(settings.raw_string).toBe('not-json');
  });
});

describe('getAdminSiteSettings', () => {
  it('includes sensitive keys', async () => {
    mockSupabase.__mockData(fakeRows);
    const settings = await getAdminSiteSettings();

    expect(settings).toHaveProperty('site_name', 'Tamazirtino');
    expect(settings).toHaveProperty('chatbot_api_key', 'sk-secret-123');
  });

  it('returns empty object on error', async () => {
    mockSupabase.__mockError('unauthorized');
    const settings = await getAdminSiteSettings();
    expect(settings).toEqual({});
  });
});

describe('updateSiteSetting', () => {
  it('clears cache after update', async () => {
    mockSupabase.__mockData(fakeRows);
    await getSiteSettings();

    mockSupabase.__mockResponse({ data: null, error: null });
    await updateSiteSetting('site_name', 'New Name');

    mockSupabase.from.mockClear();
    mockSupabase.__mockData(fakeRows);
    await getSiteSettings();
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('throws on error', async () => {
    mockSupabase.__mockError('permission denied');
    await expect(updateSiteSetting('site_name', 'x')).rejects.toEqual({ message: 'permission denied' });
  });
});
