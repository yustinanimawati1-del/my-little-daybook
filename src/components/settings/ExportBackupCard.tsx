import React, { useRef, useState } from 'react';
import { Check, Clock, Download, Lock, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useCreative } from '../../context/CreativeContext';
import { formatBytes } from '../../services/creativeStorage';
import {
  exportBackupAsJson,
  parseAndValidateBackupJson,
  type DaybookBackupPayload,
} from '../../services/exportService';
import { StationeryCard } from '../ui/StationeryCard';

const LAST_BACKUP_KEY_PREFIX = 'mld_last_backup_at_';

export const ExportBackupCard: React.FC = () => {
  const { user, language, locale, planner, restoreBackup, t } = useApp();
  const { creative, replaceCreativeData, storageUsage, autosaveError } = useCreative();
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<DaybookBackupPayload | null>(null);
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() => {
    if (!user) return null;
    try {
      return window.localStorage.getItem(`${LAST_BACKUP_KEY_PREFIX}${user.id}`);
    } catch {
      return null;
    }
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!user) return null;

  const isId = language === 'id';

  const notify = (msg: string) => {
    setExportStatus(msg);
    setTimeout(() => setExportStatus(null), 3500);
  };

  const handleSaveDataCopy = () => {
    exportBackupAsJson(user, planner, creative);
    const nowIso = new Date().toISOString();
    setLastBackupAt(nowIso);
    try {
      window.localStorage.setItem(`${LAST_BACKUP_KEY_PREFIX}${user.id}`, nowIso);
    } catch {
      // ignore storage quota errors
    }
    notify(isId ? 'Salinan data berhasil disimpan!' : 'Data copy saved!');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setRestoreError(null);
    setPendingBackup(null);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const result = parseAndValidateBackupJson(text);
      if (!result.valid) {
        setRestoreError(result.error);
        return;
      }
      setPendingBackup(result.backup);
    } catch {
      setRestoreError(
        isId ? 'File yang dipilih tidak dapat dibaca.' : 'Could not read the selected file.',
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const confirmRestore = async () => {
    if (!pendingBackup) return;
    await restoreBackup(pendingBackup);
    if (pendingBackup.creative) {
      await replaceCreativeData(pendingBackup.creative);
    }
    setPendingBackup(null);
    notify(isId ? 'Salinan data berhasil dipulihkan!' : 'Data copy restored successfully!');
  };

  const formattedLastBackup = lastBackupAt
    ? new Date(lastBackupAt).toLocaleString(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <StationeryCard>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
            {t('settings.exportBackup')}
          </h2>
          <p className="text-xs text-[var(--ink-secondary)]">
            {t('settings.exportBackupSub')}
          </p>
          {storageUsage.usedBytes > 0 && (
            <p className="mt-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
              {isId ? 'Penyimpanan Lokal Terpakai:' : 'Local Storage Used:'}{' '}
              {formatBytes(storageUsage.usedBytes)}
              {storageUsage.quotaBytes > 0
                ? ` ${isId ? 'dari' : 'of'} ${formatBytes(storageUsage.quotaBytes)}`
                : ''}
            </p>
          )}
          {autosaveError && (
            <p className="mt-1 text-xs font-bold text-rose-600">{autosaveError}</p>
          )}
        </div>
        {exportStatus && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <Check className="h-3.5 w-3.5" /> {exportStatus}
          </span>
        )}
      </div>

      {/* Save Data Copy + Last Backup Date */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSaveDataCopy}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:opacity-95"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{t('settings.exportJson')}</span>
        </button>

        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
          <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          <span>
            {formattedLastBackup
              ? isId
                ? `Backup terakhir: ${formattedLastBackup}`
                : `Last backup: ${formattedLastBackup}`
              : isId
                ? 'Belum pernah menyimpan salinan data'
                : 'No backup saved yet'}
          </span>
        </div>
      </div>

      {/* Account Privacy Reassurance */}
      <div className="mt-3 flex items-start gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft)]/50 px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
        <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
        <span>
          {isId
            ? `Data jurnal Anda tersimpan pribadi hanya untuk akun ${user.email || 'ini'} dan tidak dapat dilihat atau tertukar dengan akun pengguna lain.`
            : `Your journal data is stored privately for ${user.email || 'this account'} only and cannot be viewed or mixed with other accounts.`}
        </span>
      </div>

      {/* Restore with Validation & Confirmation */}
      <div className="mt-4 rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[var(--ink-primary)]">
              {t('settings.restoreJson')}
            </div>
            <p className="text-[11px] text-[var(--ink-secondary)]">
              {isId
                ? 'File salinan diperiksa terlebih dahulu sebelum menggantikan data yang ada.'
                : 'Your saved copy is verified before any existing data is replaced.'}
            </p>
          </div>
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
            <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{t('settings.chooseFile')}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
            />
          </label>
        </div>

        {restoreError && (
          <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            {restoreError}
          </div>
        )}

        {pendingBackup && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <div className="font-bold">
              {isId ? 'Konfirmasi Pulihkan Salinan Data' : 'Confirm Data Copy Restore'}
            </div>
            <p className="mt-1">
              {isId ? 'Salinan data valid dibuat pada ' : 'Valid data copy saved on '}
              <strong>{new Date(pendingBackup.exportedAt).toLocaleString(locale)}</strong>.{' '}
              {isId
                ? 'Memulihkan akan menggantikan data dan pengaturan jurnal Anda saat ini.'
                : 'Restoring will replace your current journal data and preferences.'}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void confirmRestore()}
                className="rounded-xl bg-amber-700 px-3.5 py-1.5 text-xs font-bold text-white"
              >
                {isId ? 'Ya, Pulihkan Data' : 'Confirm Restore'}
              </button>
              <button
                type="button"
                onClick={() => setPendingBackup(null)}
                className="rounded-xl border border-amber-400 bg-white px-3.5 py-1.5 text-xs font-bold text-amber-900"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
            </div>
          </div>
        )}
      </div>
    </StationeryCard>
  );
};

