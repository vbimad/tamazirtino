import { describe, it, expect, vi, beforeEach } from 'vitest';

// vi.hoisted runs before vi.mock factories, so the variable is accessible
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

import { getTours, clearToursCache } from '@/lib/db/tours';

const fakeTours = [
  { id: '1', title_en: 'Sahara Tour', active: true, created_at: '2025-01-01' },
  { id: '2', title_en: 'Atlas Mountains', active: true, created_at: '2025-01-02' },
];

beforeEach(() => {
  clearToursCache();
  vi.clearAllMocks();
});

describe('getTours', () => {
  it('fetches tours from Supabase on first call', async () => {
    mockSupabase.__mockData(fakeTours);
    const result = await getTours();
    expect(result).toEqual(fakeTours);
    expect(mockSupabase.from).toHaveBeenCalledWith('tours');
  });

  it('returns cached data on second call (same filters)', async () => {
    mockSupabase.__mockData(fakeTours);
    const first = await getTours();
    mockSupabase.from.mockClear();

    const second = await getTours();
    expect(second).toEqual(first);
    expect(mockSupabase.from).not.toHaveBeenCalled();
  });

  it('fetches again after clearToursCache()', async () => {
    mockSupabase.__mockData(fakeTours);
    await getTours();

    clearToursCache();
    mockSupabase.from.mockClear();
    mockSupabase.__mockData([fakeTours[0]]);

    const result = await getTours();
    expect(result).toEqual([fakeTours[0]]);
    expect(mockSupabase.from).toHaveBeenCalledWith('tours');
  });

  it('uses a different cache key for different filters', async () => {
    mockSupabase.__mockData(fakeTours);
    await getTours({ active: true });

    mockSupabase.from.mockClear();
    mockSupabase.__mockData([]);
    await getTours({ featured: true });
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('returns empty array on error', async () => {
    mockSupabase.__mockError('network error');
    const result = await getTours();
    expect(result).toEqual([]);
  });
});
