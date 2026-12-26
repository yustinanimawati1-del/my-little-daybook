import React, { useRef, useState } from 'react';
import { Check, Download, FileDown, FileJson, Printer, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useCreative } from '../../context/CreativeContext';
import { formatBytes } from '../../services/creativeStorage';
import {
  exportBackupAsJson,
  exportElementAsJpg,
  exportSelectedContentAsPdf,
  parseAndValidateBackupJson,
  type DaybookBackupPayload,
  type PdfExportSection,
} from '../../services/exportService';
import { StationeryCard } from '../ui/StationeryCard';

const PDF_SECTIONS: { id: PdfExportSection; navKey: 'daily' | 'goals' | 'habits' | 'meals' | 'groceries' | 'budget' | 'notes' | 'reminders' }[] = [
  { id: 'daily', navKey: 'daily' },
  { id: 'goals', navKey: 'goals' },
  { id: 'habits', navKey: 'habits' },
  { id: 'meals', navKey: 'meals' },
  { id: 'groceries', navKey: 'groceries' },
  { id: 'budget', navKey: 'budget' },
  { id: 'notes', navKey: 'notes' },
  { id: 'reminders', navKey: 'reminders' },
];

export const ExportBackupCard: React.FC = () => {
  const { user, language, planner, restoreBackup, t } = useApp();
  const { creative, replaceCreativeData, storageUsage, autosaveError } = useCreative();
  const [selectedSections, setSelectedSections] = useState<PdfExportSection[]>([
    'daily',
    'goals',
    'habits',
    'groceries',
    'budget',
  ]);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [pendingBackup, setPendingBackup] = useState<DaybookBackupPayload | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!user) return null;

  const notify = (msg: string) => {
    setExportStatus(msg);
    setTimeout(() => setExportStatus(null), 3000);
  };

  const togglePdfSection = (id: PdfExportSection) => {
    setSelectedSections((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const handleJpgExport = async () => {
    const el = document.getElementById('daybook-export-root');
    if (!el) return;
    await exportElementAsJpg(el);
    notify('Saved current view as JPG!');
  };

  const handlePdfExport = () => {
    if (selectedSections.length === 0) {
      setRestoreError('Please select at least one section to export as PDF.');
      return;
    }
    setRestoreError(null);
    exportSelectedContentAsPdf(user, planner, selectedSections);
    notify('PDF downloaded!');
  };

  const handleJsonExport = () => {
    exportBackupAsJson(user, planner, creative);
    notify('Full JSON backup downloaded!');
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
      setRestoreError('Could not read the selected file.');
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
    notify('Backup restored successfully!');
  };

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
              {language === 'id' ? 'Penyimpanan Lokal Terpakai:' : 'Local Storage Used:'}{' '}
              {formatBytes(storageUsage.usedBytes)}
              {storageUsage.quotaBytes > 0
                ? ` ${language === 'id' ? 'dari' : 'of'} ${formatBytes(storageUsage.quotaBytes)}`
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

      {/* Quick Page Export & Print */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void handleJpgExport()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
        >
          <Download className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          {t('settings.exportJpg')}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
        >
          <Printer className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          {t('settings.printPlanner')}
        </button>
        <button
          type="button"
          onClick={handleJsonExport}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
        >
          <FileJson className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
          {t('settings.exportJson')}
        </button>
      </div>

      {/* Selective PDF Export */}
      <div className="mt-4 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-[var(--ink-primary)]">
            {t('settings.selectPdf')}
          </span>
          <button
            type="button"
            onClick={handlePdfExport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-95"
          >
            <FileDown className="h-3.5 w-3.5" />
            {t('settings.exportPdf')}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {PDF_SECTIONS.map((sec) => {
            const active = selectedSections.includes(sec.id);
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => togglePdfSection(sec.id)}
                className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-paper)] bg-white text-[var(--ink-secondary)]'
                }`}
              >
                {t(`nav.${sec.navKey}`)}
              </button>
            );
          })}
        </div>
      </div>

      {/* JSON Restore with Validation & Confirmation */}
      <div className="mt-4 rounded-2xl border border-dashed border-[var(--border-dashed)] bg-[var(--bg-paper)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[var(--ink-primary)]">
              {t('settings.restoreJson')}
            </div>
            <p className="text-[11px] text-[var(--ink-secondary)]">
              {language === 'id'
                ? 'File cadangan divalidasi sebelum data yang ada digantikan.'
                : 'Backups are validated before any existing data is replaced.'}
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-white px-3.5 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]">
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
            <div className="font-bold">Confirm Backup Restore</div>
            <p className="mt-1">
              Valid backup exported on{' '}
              <strong>{new Date(pendingBackup.exportedAt).toLocaleString()}</strong>. Restoring will
              replace your current planner data and preferences.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void confirmRestore()}
                className="rounded-xl bg-amber-700 px-3.5 py-1.5 text-xs font-bold text-white"
              >
                Confirm Restore
              </button>
              <button
                type="button"
                onClick={() => setPendingBackup(null)}
                className="rounded-xl border border-amber-400 bg-white px-3.5 py-1.5 text-xs font-bold text-amber-900"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </StationeryCard>
  );
};
