import type { PlannerSnapshot, UserProfile } from '../types';
import type { CreativeWorkspaceData } from '../types/creative';

export interface DaybookBackupPayload {
  app: 'my-little-daybook';
  schemaVersion: 1;
  exportedAt: string;
  profile: UserProfile;
  planner: PlannerSnapshot;
  creative?: CreativeWorkspaceData;
}

function triggerDownload(href: string, filename: string, revokeAfterMs = 0): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (revokeAfterMs > 0) {
    window.setTimeout(() => URL.revokeObjectURL(href), revokeAfterMs);
  }
}

export function exportBackupAsJson(
  user: UserProfile,
  planner: PlannerSnapshot,
  creative?: CreativeWorkspaceData,
): void {
  const payload: DaybookBackupPayload = {
    app: 'my-little-daybook',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    profile: user,
    planner,
    creative,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  triggerDownload(
    url,
    `my-little-daybook-backup-${new Date().toISOString().slice(0, 10)}.json`,
    5000,
  );
}

export function parseAndValidateBackupJson(
  rawText: string,
): { valid: true; backup: DaybookBackupPayload } | { valid: false; error: string } {
  try {
    const parsed = JSON.parse(rawText) as Partial<DaybookBackupPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, error: 'Backup file is not a valid JSON object.' };
    }
    if (parsed.app !== 'my-little-daybook') {
      return {
        valid: false,
        error: 'This file does not appear to be a My Little Daybook backup.',
      };
    }
    if (parsed.schemaVersion !== 1) {
      return { valid: false, error: 'Unsupported backup schema version.' };
    }
    if (!parsed.profile || typeof parsed.profile !== 'object' || !parsed.profile.theme) {
      return { valid: false, error: 'Backup is missing valid user profile data.' };
    }
    if (
      !parsed.planner ||
      typeof parsed.planner !== 'object' ||
      !Array.isArray(parsed.planner.schedule) ||
      !Array.isArray(parsed.planner.priorities) ||
      !parsed.planner.budget
    ) {
      return { valid: false, error: 'Backup is missing required planner data.' };
    }
    return { valid: true, backup: parsed as DaybookBackupPayload };
  } catch {
    return { valid: false, error: 'Could not parse JSON. Please select a valid .json backup file.' };
  }
}
