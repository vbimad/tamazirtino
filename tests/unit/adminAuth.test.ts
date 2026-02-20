import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Mock secureStorage (hoisted) ---
const secureStore: Record<string, string> = {};

vi.mock('@/lib/secureStorage', () => ({
  secureSetItem: vi.fn(async (key: string, value: unknown) => {
    secureStore[key] = String(value);
  }),
  secureGetItem: vi.fn(async (key: string) => secureStore[key] ?? null),
  secureRemoveItem: vi.fn((key: string) => { delete secureStore[key]; }),
  secureHasItem: vi.fn((key: string) => key in secureStore),
}));

// --- Mock supabase client (hoisted) ---
const mockAuth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signOut: vi.fn().mockResolvedValue({ error: null }),
  updateUser: vi.fn(),
  onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
}));

const mockMaybeSingle = vi.hoisted(() => vi.fn());
const mockEq = vi.hoisted(() => vi.fn().mockReturnValue({ maybeSingle: mockMaybeSingle }));
const mockSelect = vi.hoisted(() => vi.fn().mockReturnValue({ eq: mockEq }));
const mockFrom = vi.hoisted(() => vi.fn().mockReturnValue({ select: mockSelect }));

vi.mock('@/lib/client', () => ({
  supabase: {
    auth: mockAuth,
    from: mockFrom,
  },
}));

import {
  adminLogin,
  isAdminSessionValid,
  adminLogout,
  hasActiveAdminSession,
  getAdminInfo,
} from '@/lib/adminAuth';

function clearSecureStore() {
  for (const k of Object.keys(secureStore)) delete secureStore[k];
}

beforeEach(() => {
  clearSecureStore();
  vi.clearAllMocks();
  // Restore default chain
  mockFrom.mockReturnValue({ select: mockSelect });
  mockSelect.mockReturnValue({ eq: mockEq });
  mockEq.mockReturnValue({ maybeSingle: mockMaybeSingle });
});

// ---------------------------------------------------------------------------
// adminLogin
// ---------------------------------------------------------------------------
describe('adminLogin', () => {
  it('returns error for empty credentials', async () => {
    const result = await adminLogin('', '');
    expect(result.success).toBe(false);
    expect(result.message).toContain('required');
  });

  it('returns error on auth failure', async () => {
    mockAuth.signInWithPassword.mockResolvedValueOnce({
      data: { user: null },
      error: { message: 'Invalid login credentials' },
    });

    const result = await adminLogin('admin@test.com', 'wrong');
    expect(result.success).toBe(false);
    expect(result.message).toContain('Invalid');
  });

  it('returns error when user is not an admin', async () => {
    mockAuth.signInWithPassword.mockResolvedValueOnce({
      data: { user: { id: 'user-1', email: 'user@test.com' }, session: {} },
      error: null,
    });
    mockMaybeSingle.mockResolvedValueOnce({ data: null, error: null });

    const result = await adminLogin('user@test.com', 'pass123');
    expect(result.success).toBe(false);
    expect(result.message).toContain('not an administrator');
    expect(mockAuth.signOut).toHaveBeenCalled();
  });

  it('creates session on successful admin login', async () => {
    mockAuth.signInWithPassword.mockResolvedValueOnce({
      data: { user: { id: 'admin-1', email: 'admin@test.com' }, session: {} },
      error: null,
    });
    mockMaybeSingle.mockResolvedValueOnce({ data: { id: 'row-1' }, error: null });

    const result = await adminLogin('admin@test.com', 'correct');
    expect(result.success).toBe(true);
    expect(result.session).toBeDefined();
    expect(result.session!.email).toBe('admin@test.com');
    expect(secureStore).toHaveProperty('admin_session_token');
    expect(secureStore).toHaveProperty('admin_session_expiry');
  });
});

// ---------------------------------------------------------------------------
// isAdminSessionValid
// ---------------------------------------------------------------------------
describe('isAdminSessionValid', () => {
  it('returns false when no session exists', async () => {
    const valid = await isAdminSessionValid();
    expect(valid).toBe(false);
  });

  it('returns true when session exists and is not expired', async () => {
    secureStore['admin_session_token'] = 'abc123';
    secureStore['admin_session_expiry'] = String(Date.now() + 3_600_000);

    const valid = await isAdminSessionValid();
    expect(valid).toBe(true);
  });

  it('returns false and cleans up when session is expired', async () => {
    secureStore['admin_session_token'] = 'abc123';
    secureStore['admin_session_expiry'] = String(Date.now() - 1000);

    const valid = await isAdminSessionValid();
    expect(valid).toBe(false);
  });

  it('returns false on non-numeric expiry', async () => {
    secureStore['admin_session_token'] = 'abc123';
    secureStore['admin_session_expiry'] = 'not-a-number';

    const valid = await isAdminSessionValid();
    expect(valid).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// hasActiveAdminSession (synchronous)
// ---------------------------------------------------------------------------
describe('hasActiveAdminSession', () => {
  it('returns false when no session token stored', () => {
    expect(hasActiveAdminSession()).toBe(false);
  });

  it('returns true when both token and expiry are stored', () => {
    secureStore['admin_session_token'] = 'tok';
    secureStore['admin_session_expiry'] = '9999999999999';
    expect(hasActiveAdminSession()).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// adminLogout
// ---------------------------------------------------------------------------
describe('adminLogout', () => {
  it('clears session storage and signs out', async () => {
    secureStore['admin_session_token'] = 'tok';
    secureStore['admin_session_expiry'] = '123';
    secureStore['admin_session_id'] = 'id';
    secureStore['admin_session_email'] = 'a@b.com';

    await adminLogout();

    expect(secureStore).not.toHaveProperty('admin_session_token');
    expect(secureStore).not.toHaveProperty('admin_session_expiry');
    expect(mockAuth.signOut).toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// getAdminInfo
// ---------------------------------------------------------------------------
describe('getAdminInfo', () => {
  it('returns null values when no session', async () => {
    const info = await getAdminInfo();
    expect(info.adminId).toBeNull();
    expect(info.email).toBeNull();
  });

  it('returns stored admin info', async () => {
    secureStore['admin_session_id'] = 'admin-1';
    secureStore['admin_session_email'] = 'admin@test.com';

    const info = await getAdminInfo();
    expect(info.adminId).toBe('admin-1');
    expect(info.email).toBe('admin@test.com');
  });
});
