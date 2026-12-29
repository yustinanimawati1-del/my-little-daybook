import type {
  ActivationCodeRecord,
  AdminUserRecord,
  PremiumEntitlement,
  PremiumPlan,
  PremiumStatus,
  UserRole,
} from '../types';
import { dbDelete, dbGet, dbSet } from './storage';
import { isSupabaseConfigured, supabase } from './supabaseClient';

const ENTITLEMENT_CACHE_PREFIX = 'entitlement:';

export const FREE_ENTITLEMENT: PremiumEntitlement = {
  role: 'user',
  premiumStatus: 'free',
  premiumPlan: 'free',
  premiumExpiresAt: null,
  activatedAt: null,
  source: 'unconfigured',
};

interface RpcEntitlementPayload {
  authenticated?: boolean;
  role?: string;
  premium_status?: string;
  premium_plan?: string;
  premium_expires_at?: string | null;
  activated_at?: string | null;
}

interface RpcRedeemPayload extends RpcEntitlementPayload {
  ok?: boolean;
  error_code?: string;
  message?: string;
}

function normalizeRole(role?: string): UserRole {
  return role === 'admin' ? 'admin' : 'user';
}

function normalizeStatus(status?: string, expiresAt?: string | null, plan?: string): PremiumStatus {
  if (status === 'active' && plan === 'timed' && expiresAt) {
    if (new Date(expiresAt).getTime() < Date.now()) {
      return 'expired';
    }
  }
  if (status === 'active' || status === 'expired' || status === 'revoked') {
    return status;
  }
  return 'free';
}

function normalizePlan(plan?: string): PremiumPlan {
  if (plan === 'lifetime' || plan === 'timed') return plan;
  return 'free';
}

export async function clearEntitlementCache(userId: string): Promise<void> {
  await dbDelete(`${ENTITLEMENT_CACHE_PREFIX}${userId}`);
}

export async function fetchMyEntitlement(userId: string): Promise<PremiumEntitlement> {
  if (!isSupabaseConfigured() || !supabase) {
    return { ...FREE_ENTITLEMENT, source: 'unconfigured' };
  }

  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
  if (!isOnline) {
    const cached = await dbGet<PremiumEntitlement>(`${ENTITLEMENT_CACHE_PREFIX}${userId}`);
    if (cached) {
      const status = normalizeStatus(cached.premiumStatus, cached.premiumExpiresAt, cached.premiumPlan);
      return { ...cached, premiumStatus: status, source: 'offline_cache' };
    }
    return { ...FREE_ENTITLEMENT, source: 'offline_cache' };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    return { ...FREE_ENTITLEMENT, source: 'supabase' };
  }

  const { data, error } = await supabase.rpc('get_my_entitlement');
  if (error || !data) {
    // If transient network failure, fall back to previously server-verified offline cache
    const cached = await dbGet<PremiumEntitlement>(`${ENTITLEMENT_CACHE_PREFIX}${userId}`);
    if (cached) {
      const status = normalizeStatus(cached.premiumStatus, cached.premiumExpiresAt, cached.premiumPlan);
      return { ...cached, premiumStatus: status, source: 'offline_cache' };
    }
    return { ...FREE_ENTITLEMENT, source: 'supabase' };
  }

  const payload = data as RpcEntitlementPayload;
  const plan = normalizePlan(payload.premium_plan);
  const expiresAt = payload.premium_expires_at ?? null;
  const entitlement: PremiumEntitlement = {
    role: normalizeRole(payload.role),
    premiumStatus: normalizeStatus(payload.premium_status, expiresAt, plan),
    premiumPlan: plan,
    premiumExpiresAt: expiresAt,
    activatedAt: payload.activated_at ?? null,
    source: 'supabase',
  };

  await dbSet(`${ENTITLEMENT_CACHE_PREFIX}${userId}`, entitlement);
  return entitlement;
}

export async function redeemActivationCode(
  userId: string,
  rawCode: string,
): Promise<{ ok: true; entitlement: PremiumEntitlement } | { ok: false; errorCode: string; message: string }> {
  const cleanCode = rawCode.trim().toUpperCase().replace(/\s+/g, '');
  if (!cleanCode || cleanCode.length < 6) {
    return {
      ok: false,
      errorCode: 'INVALID_CODE',
      message: 'Please enter a valid activation code.',
    };
  }

  if (!isSupabaseConfigured() || !supabase) {
    return {
      ok: false,
      errorCode: 'BACKEND_UNCONFIGURED',
      message:
        'Supabase backend is not configured yet. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to validate activation codes on the server.',
    };
  }

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      ok: false,
      errorCode: 'OFFLINE',
      message: 'Internet connection is required to verify and redeem your activation code.',
    };
  }

  const { data, error } = await supabase.rpc('redeem_activation_code', {
    p_code: cleanCode,
  });

  if (error) {
    return {
      ok: false,
      errorCode: 'RPC_ERROR',
      message: error.message || 'Unable to verify activation code right now. Please try again.',
    };
  }

  const payload = (data ?? {}) as RpcRedeemPayload;
  if (!payload.ok) {
    return {
      ok: false,
      errorCode: payload.error_code ?? 'INVALID_CODE',
      message: payload.message ?? 'Invalid or unavailable activation code.',
    };
  }

  const plan = normalizePlan(payload.premium_plan);
  const expiresAt = payload.premium_expires_at ?? null;
  const entitlement: PremiumEntitlement = {
    role: normalizeRole(payload.role),
    premiumStatus: normalizeStatus(payload.premium_status, expiresAt, plan),
    premiumPlan: plan,
    premiumExpiresAt: expiresAt,
    activatedAt: payload.activated_at ?? new Date().toISOString(),
    source: 'supabase',
  };

  await dbSet(`${ENTITLEMENT_CACHE_PREFIX}${userId}`, entitlement);
  return { ok: true, entitlement };
}

export async function adminGenerateCodes(params: {
  count: number;
  durationType: 'lifetime' | 'timed';
  durationDays?: number | null;
  expiresAt?: string | null;
  batchLabel?: string;
  notes?: string;
}): Promise<ActivationCodeRecord[]> {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data, error } = await supabase.rpc('admin_generate_codes', {
    p_count: params.count,
    p_duration_type: params.durationType,
    p_duration_days: params.durationType === 'timed' ? (params.durationDays ?? 30) : null,
    p_expires_at: params.expiresAt || null,
    p_batch_label: params.batchLabel || null,
    p_notes: params.notes || null,
  });
  if (error) throw new Error(error.message);
  return (data ?? []) as ActivationCodeRecord[];
}

export async function adminListCodes(): Promise<ActivationCodeRecord[]> {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data, error } = await supabase.rpc('admin_list_codes');
  if (error) throw new Error(error.message);
  return (data ?? []) as ActivationCodeRecord[];
}

export async function adminRevokeCode(codeId: string): Promise<ActivationCodeRecord> {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data, error } = await supabase.rpc('admin_revoke_code', {
    p_code_id: codeId,
  });
  if (error) throw new Error(error.message);
  return data as ActivationCodeRecord;
}

export async function adminListUsers(): Promise<AdminUserRecord[]> {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { data, error } = await supabase.rpc('admin_list_users');
  if (error) throw new Error(error.message);
  return (data ?? []) as AdminUserRecord[];
}

export async function adminSetUserPremium(params: {
  userId: string;
  status: PremiumStatus;
  plan: PremiumPlan;
  expiresAt?: string | null;
}): Promise<void> {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  const { error } = await supabase.rpc('admin_set_user_premium', {
    p_user_id: params.userId,
    p_status: params.status,
    p_plan: params.plan,
    p_expires_at: params.expiresAt || null,
  });
  if (error) throw new Error(error.message);
}
