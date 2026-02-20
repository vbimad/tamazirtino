/**
 * Reusable Supabase client mock factory for Vitest.
 *
 * Usage:
 *   vi.mock('@/lib/client', () => ({ supabase: createMockSupabase() }));
 *
 * Then in each test:
 *   const { supabase } = await import('@/lib/client');
 *   (supabase as any).__mockResponse({ data: [...], error: null });
 */

import { vi } from 'vitest';

export interface MockResponse {
  data: any;
  error: any;
  count?: number | null;
}

/**
 * Creates a fully chainable Supabase mock.
 * Every PostgREST method (.from().select().eq().order() …) returns the same
 * builder so you can chain anything without crashes. Calling the terminal
 * methods (.single(), .maybeSingle(), or the implicit await) resolves with
 * whatever was set via __mockResponse.
 */
export function createMockSupabase() {
  let nextResponse: MockResponse = { data: null, error: null };

  const builder: Record<string, any> = {};

  // Every query-builder method returns `builder` so chaining works
  const chainMethods = [
    'select', 'insert', 'update', 'upsert', 'delete',
    'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'like', 'ilike', 'is', 'in',
    'order', 'limit', 'range', 'single', 'maybeSingle',
    'filter', 'match', 'not', 'or', 'contains', 'containedBy',
    'textSearch', 'csv',
  ];

  for (const method of chainMethods) {
    builder[method] = vi.fn().mockImplementation(() => builder);
  }

  // Make the builder thenable so `await query` works
  builder.then = (resolve: (v: MockResponse) => void) => {
    resolve(nextResponse);
    return Promise.resolve(nextResponse);
  };

  // Override terminal methods to also resolve
  builder.single = vi.fn().mockImplementation(() => Promise.resolve(nextResponse));
  builder.maybeSingle = vi.fn().mockImplementation(() => Promise.resolve(nextResponse));

  const from = vi.fn().mockReturnValue(builder);

  // Auth mock
  const auth = {
    signInWithPassword: vi.fn().mockResolvedValue({ data: { user: null, session: null }, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    updateUser: vi.fn().mockResolvedValue({ data: null, error: null }),
    onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
    getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
  };

  const mock = {
    from,
    auth,
    __builder: builder,
    /** Set the response that the next query will resolve with */
    __mockResponse(resp: Partial<MockResponse>) {
      nextResponse = { data: null, error: null, ...resp };
    },
    /** Convenience: set response data (no error) */
    __mockData(data: any) {
      nextResponse = { data, error: null };
    },
    /** Convenience: set an error response */
    __mockError(message: string) {
      nextResponse = { data: null, error: { message } };
    },
  };

  return mock;
}

export type MockSupabase = ReturnType<typeof createMockSupabase>;
