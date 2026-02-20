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
  getBookings,
  clearBookingsCache,
  createBooking,
  updateBooking,
  deleteBooking,
  getBookingsCountByStatus,
} from '@/lib/db/bookings';

const fakeBookings = [
  { id: 'b1', customer_email: 'a@test.com', status: 'pending', created_at: '2025-01-01' },
  { id: 'b2', customer_email: 'b@test.com', status: 'confirmed', created_at: '2025-01-02' },
];

beforeEach(() => {
  clearBookingsCache();
  vi.clearAllMocks();
});

describe('getBookings', () => {
  it('fetches bookings from DB on first call', async () => {
    mockSupabase.__mockData(fakeBookings);
    const result = await getBookings();
    expect(result).toEqual(fakeBookings);
    expect(mockSupabase.from).toHaveBeenCalledWith('bookings');
  });

  it('returns cached data on second call (same filters)', async () => {
    mockSupabase.__mockData(fakeBookings);
    await getBookings();

    mockSupabase.from.mockClear();
    const result = await getBookings();
    expect(result).toEqual(fakeBookings);
    expect(mockSupabase.from).not.toHaveBeenCalled();
  });

  it('fetches again after clearBookingsCache()', async () => {
    mockSupabase.__mockData(fakeBookings);
    await getBookings();

    clearBookingsCache();
    mockSupabase.from.mockClear();
    mockSupabase.__mockData([]);
    await getBookings();
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('returns empty array on error', async () => {
    mockSupabase.__mockError('connection reset');
    const result = await getBookings();
    expect(result).toEqual([]);
  });
});

describe('mutations clear cache', () => {
  it('createBooking clears cache', async () => {
    mockSupabase.__mockData(fakeBookings);
    await getBookings();

    mockSupabase.__mockData(fakeBookings[0]);
    await createBooking({ customer_email: 'new@test.com', status: 'pending' } as any);

    mockSupabase.from.mockClear();
    mockSupabase.__mockData(fakeBookings);
    await getBookings();
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('updateBooking clears cache', async () => {
    mockSupabase.__mockData(fakeBookings);
    await getBookings();

    mockSupabase.__mockData(fakeBookings[0]);
    await updateBooking('b1', { status: 'confirmed' });

    mockSupabase.from.mockClear();
    mockSupabase.__mockData(fakeBookings);
    await getBookings();
    expect(mockSupabase.from).toHaveBeenCalled();
  });

  it('deleteBooking clears cache', async () => {
    mockSupabase.__mockData(fakeBookings);
    await getBookings();

    mockSupabase.__mockResponse({ data: null, error: null });
    await deleteBooking('b1');

    mockSupabase.from.mockClear();
    mockSupabase.__mockData(fakeBookings);
    await getBookings();
    expect(mockSupabase.from).toHaveBeenCalled();
  });
});

describe('getBookingsCountByStatus', () => {
  it('returns counts per status', async () => {
    mockSupabase.__mockResponse({ data: null, error: null, count: 5 });
    const counts = await getBookingsCountByStatus();
    expect(counts.pending).toBe(5);
    expect(counts.confirmed).toBe(5);
    expect(counts.cancelled).toBe(5);
    expect(counts.completed).toBe(5);
  });
});
