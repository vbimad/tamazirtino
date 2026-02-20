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
  getTransportServices,
  clearTransportCache,
  createTransportService,
  updateTransportService,
  deleteTransportService,
} from '@/lib/db/transport';

const fakeServices = [
  { id: '1', title_en: 'Airport Transfer', is_active: true },
  { id: '2', title_en: 'City Tour Van', is_active: true },
];

beforeEach(() => {
  clearTransportCache();
  vi.clearAllMocks();
});

describe('getTransportServices', () => {
  it('fetches from DB on first call', async () => {
    mockSupabase.__mockData(fakeServices);
    const result = await getTransportServices();
    expect(result).toEqual(fakeServices);
    expect(mockSupabase.from).toHaveBeenCalledWith('transport_services');
  });

  it('returns cached data on second call', async () => {
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();

    mockSupabase.from.mockClear();
    const result = await getTransportServices();
    expect(result).toEqual(fakeServices);
    expect(mockSupabase.from).not.toHaveBeenCalled();
  });

  it('fetches again after clearTransportCache()', async () => {
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();

    clearTransportCache();
    mockSupabase.from.mockClear();
    mockSupabase.__mockData([fakeServices[0]]);
    await getTransportServices();
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('returns empty array on error', async () => {
    mockSupabase.__mockError('timeout');
    const result = await getTransportServices();
    expect(result).toEqual([]);
  });
});

describe('mutations clear cache', () => {
  it('createTransportService clears cache', async () => {
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();

    mockSupabase.__mockData(fakeServices[0]);
    await createTransportService({ title_en: 'New' } as any);

    mockSupabase.from.mockClear();
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('updateTransportService clears cache', async () => {
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();

    mockSupabase.__mockData(fakeServices[0]);
    await updateTransportService('1', { title_en: 'Updated' });

    mockSupabase.from.mockClear();
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('deleteTransportService clears cache', async () => {
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();

    mockSupabase.__mockResponse({ data: null, error: null });
    await deleteTransportService('1');

    mockSupabase.from.mockClear();
    mockSupabase.__mockData(fakeServices);
    await getTransportServices();
    expect(mockSupabase.from).toHaveBeenCalled();
  });
});
