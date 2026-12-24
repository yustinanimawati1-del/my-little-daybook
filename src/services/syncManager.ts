import type { PlannerSnapshot, SyncStatus, UserProfile } from '../types';
import { dbGet, dbSet } from './storage';
import { isSupabaseConfigured, supabase } from './supabaseClient';

export interface SyncQueueItem {
  id: string;
  userId: string;
  entity: 'profile' | 'planner';
  localUpdatedAt: string;
  retryCount: number;
  lastError?: string;
}

export interface SyncConflict {
  entity: 'planner' | 'profile';
  localUpdatedAt: string;
  remoteUpdatedAt: string;
  remoteSnapshot?: PlannerSnapshot;
}

export interface SyncState {
  status: SyncStatus;
  pendingCount: number;
  lastSyncedAt: string | null;
  lastError: string | null;
  cloudEnabled: boolean;
  conflict: SyncConflict | null;
}

function queueKey(userId: string) {
  return `sync:queue:${userId}`;
}

function metaKey(userId: string) {
  return `sync:meta:${userId}`;
}

export async function getSyncQueue(userId: string): Promise<SyncQueueItem[]> {
  return (await dbGet<SyncQueueItem[]>(queueKey(userId))) ?? [];
}

export async function enqueueChange(
  userId: string,
  entity: 'profile' | 'planner',
): Promise<SyncQueueItem[]> {
  const current = await getSyncQueue(userId);
  // Coalesce by entity so rapid edits don't create redundant queue entries
  const filtered = current.filter((item) => item.entity !== entity);
  const next: SyncQueueItem[] = [
    ...filtered,
    {
      id: `sq-${entity}-${Date.now()}`,
      userId,
      entity,
      localUpdatedAt: new Date().toISOString(),
      retryCount: 0,
    },
  ];
  await dbSet(queueKey(userId), next);
  return next;
}

export async function getLastSyncedAt(userId: string): Promise<string | null> {
  const meta = await dbGet<{ lastSyncedAt?: string }>(metaKey(userId));
  return meta?.lastSyncedAt ?? null;
}

async function setLastSyncedAt(userId: string, iso: string): Promise<void> {
  await dbSet(metaKey(userId), { lastSyncedAt: iso });
}

export async function runSyncCycle(userId: string): Promise<SyncState> {
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;
  const queue = await getSyncQueue(userId);
  const lastSyncedAt = await getLastSyncedAt(userId);
  const cloudEnabled = isSupabaseConfigured();

  if (!online) {
    return {
      status: 'offline',
      pendingCount: queue.length,
      lastSyncedAt,
      lastError: null,
      cloudEnabled,
      conflict: null,
    };
  }

  // Local-only mode (no Supabase credentials configured yet):
  // IndexedDB persistence is authoritative; mark queued local changes as synced locally.
  if (!cloudEnabled || !supabase) {
    const nowIso = new Date().toISOString();
    if (queue.length > 0) {
      await dbSet(queueKey(userId), []);
      await setLastSyncedAt(userId, nowIso);
    }
    return {
      status: 'synced',
      pendingCount: 0,
      lastSyncedAt: queue.length > 0 ? nowIso : lastSyncedAt ?? nowIso,
      lastError: null,
      cloudEnabled: false,
      conflict: null,
    };
  }

  // Cloud sync mode with Supabase
  if (queue.length === 0) {
    return {
      status: 'synced',
      pendingCount: 0,
      lastSyncedAt,
      lastError: null,
      cloudEnabled: true,
      conflict: null,
    };
  }

  const remaining: SyncQueueItem[] = [];
  let conflict: SyncConflict | null = null;
  let lastError: string | null = null;

  for (const item of queue) {
    try {
      if (item.entity === 'profile') {
        const profile = await dbGet<UserProfile>(`user:${userId}:profile`);
        if (profile) {
          const { error } = await supabase.from('profiles').upsert({
            id: userId,
            email: profile.email,
            profile_data: profile,
            updated_at: item.localUpdatedAt,
          });
          if (error) throw new Error(error.message);
        }
      } else if (item.entity === 'planner') {
        const snapshot = await dbGet<PlannerSnapshot>(`user:${userId}:planner`);
        if (snapshot) {
          const { data: remoteRow, error: fetchErr } = await supabase
            .from('planner_snapshots')
            .select('snapshot_data, updated_at')
            .eq('user_id', userId)
            .maybeSingle();

          if (fetchErr) throw new Error(fetchErr.message);

          if (
            remoteRow &&
            lastSyncedAt &&
            remoteRow.updated_at > lastSyncedAt &&
            remoteRow.updated_at > item.localUpdatedAt
          ) {
            conflict = {
              entity: 'planner',
              localUpdatedAt: item.localUpdatedAt,
              remoteUpdatedAt: remoteRow.updated_at,
              remoteSnapshot: remoteRow.snapshot_data as PlannerSnapshot,
            };
            // Preserve local item in queue until user resolves conflict
            remaining.push(item);
            continue;
          }

          const { error: upsertErr } = await supabase.from('planner_snapshots').upsert({
            user_id: userId,
            snapshot_data: snapshot,
            updated_at: item.localUpdatedAt,
          });
          if (upsertErr) throw new Error(upsertErr.message);
        }
      }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Sync failed';
      remaining.push({
        ...item,
        retryCount: item.retryCount + 1,
        lastError,
      });
    }
  }

  await dbSet(queueKey(userId), remaining);
  const nowIso = new Date().toISOString();
  if (remaining.length === 0 && !conflict) {
    await setLastSyncedAt(userId, nowIso);
  }

  return {
    status: remaining.length > 0 && lastError ? 'sync_failed' : 'synced',
    pendingCount: remaining.length,
    lastSyncedAt: remaining.length === 0 ? nowIso : lastSyncedAt,
    lastError,
    cloudEnabled: true,
    conflict,
  };
}

export async function resolvePlannerConflict(
  userId: string,
  resolution: 'keep_local' | 'use_cloud',
  remoteSnapshot?: PlannerSnapshot,
): Promise<SyncState> {
  if (resolution === 'use_cloud' && remoteSnapshot) {
    await dbSet(`user:${userId}:planner`, remoteSnapshot);
    await dbSet(queueKey(userId), []);
    const nowIso = new Date().toISOString();
    await setLastSyncedAt(userId, nowIso);
    return {
      status: 'synced',
      pendingCount: 0,
      lastSyncedAt: nowIso,
      lastError: null,
      cloudEnabled: isSupabaseConfigured(),
      conflict: null,
    };
  }

  // keep_local: force-push local snapshot
  const localSnapshot = await dbGet<PlannerSnapshot>(`user:${userId}:planner`);
  if (isSupabaseConfigured() && supabase && localSnapshot) {
    await supabase.from('planner_snapshots').upsert({
      user_id: userId,
      snapshot_data: localSnapshot,
      updated_at: new Date().toISOString(),
    });
  }
  await dbSet(queueKey(userId), []);
  const nowIso = new Date().toISOString();
  await setLastSyncedAt(userId, nowIso);
  return {
    status: 'synced',
    pendingCount: 0,
    lastSyncedAt: nowIso,
    lastError: null,
    cloudEnabled: isSupabaseConfigured(),
    conflict: null,
  };
}
