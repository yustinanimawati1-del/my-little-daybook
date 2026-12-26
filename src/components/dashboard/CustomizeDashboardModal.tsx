import React from 'react';
import { ArrowDown, ArrowUp, Eye, EyeOff, RotateCcw, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { WIDGET_LABELS } from '../../data/seedData';
import type { TranslationKey } from '../../i18n/translations';
import type { DashboardWidgetId } from '../../types';

interface CustomizeDashboardModalProps {
  open: boolean;
  onClose: () => void;
}

const WIDGET_TITLE_KEYS: Record<DashboardWidgetId, TranslationKey> = {
  schedule: 'dashboard.schedule',
  priorities: 'dashboard.priorities',
  calendar: 'nav.calendar',
  habits: 'dashboard.habits',
  goals: 'dashboard.goals',
  reminders: 'dashboard.reminders',
  meals: 'dashboard.meals',
  groceries: 'dashboard.groceries',
  budget: 'dashboard.budget',
  quote: 'dashboard.quote',
};

export const CustomizeDashboardModal: React.FC<CustomizeDashboardModalProps> = ({
  open,
  onClose,
}) => {
  const {
    user,
    language,
    t,
    setCardDensity,
    setShowDoodles,
    setWidgetOrder,
    toggleWidgetVisibility,
    resetDashboardLayout,
  } = useApp();

  if (!open || !user) return null;

  const { widgetOrder, hiddenWidgets } = user.dashboardPreferences;

  const widgetSubId: Record<DashboardWidgetId, string> = {
    schedule: 'Blok waktu untuk harimu',
    priorities: 'Tugas utama yang jadi fokus',
    calendar: 'Sekilas kalender bulan ini',
    habits: 'Rangkaian kebiasaan harian & mingguan',
    goals: 'Jangka pendek, menengah & panjang',
    reminders: 'Catatan & pengingat lembut',
    meals: 'Sarapan, makan siang, malam & camilan',
    groceries: 'Perlu dibeli & ingin dibeli',
    budget: 'Pengeluaran & tabungan bulanan',
    quote: 'Pikiran hangat untuk hari ini',
  };

  const moveWidget = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= widgetOrder.length) return;
    const next = [...widgetOrder];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    void setWidgetOrder(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('dashboard.customizeTitle')}
        className="paper-card flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-dashed border-[var(--border-dashed)] px-5 py-4">
          <div>
            <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
              {t('dashboard.customizeTitle')}
            </h2>
            <p className="text-xs text-[var(--ink-secondary)]">{t('dashboard.customizeSub')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.cancel')}
            className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Density & Doodles */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
              <div className="mb-2 text-xs font-bold text-[var(--ink-secondary)]">
                {t('dashboard.cardDensity')}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {(['cozy', 'compact'] as const).map((density) => (
                  <button
                    key={density}
                    type="button"
                    onClick={() => void setCardDensity(density)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      user.cardDensity === density
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {density === 'cozy' ? t('dashboard.cozy') : t('dashboard.compact')}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3">
              <div className="mb-2 text-xs font-bold text-[var(--ink-secondary)]">
                {t('dashboard.doodles')}
              </div>
              <button
                type="button"
                onClick={() => void setShowDoodles(!user.showDoodles)}
                className={`w-full rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                  user.showDoodles
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                    : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
                }`}
              >
                {user.showDoodles ? t('dashboard.doodlesShown') : t('dashboard.doodlesHidden')}
              </button>
            </div>
          </div>

          {/* Widget Order & Visibility */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--ink-secondary)]">
                {t('dashboard.widgets')}
              </span>
              <button
                type="button"
                onClick={() => void resetDashboardLayout()}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-primary)] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t('dashboard.resetOrder')}
              </button>
            </div>

            <div className="space-y-2">
              {widgetOrder.map((id: DashboardWidgetId, index: number) => {
                const isHidden = hiddenWidgets.includes(id);
                const meta = WIDGET_LABELS[id];
                const title = t(WIDGET_TITLE_KEYS[id]);
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 transition ${
                      isHidden
                        ? 'border-[var(--border-paper)] bg-[var(--bg-page)] opacity-65'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--ink-primary)]">{title}</div>
                      <div className="truncate text-[11px] text-[var(--ink-muted)]">
                        {language === 'id' ? widgetSubId[id] : meta.subtitle}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => moveWidget(index, -1)}
                        aria-label={`Move ${title} up`}
                        className="rounded-lg border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)] disabled:opacity-35"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={index === widgetOrder.length - 1}
                        onClick={() => moveWidget(index, 1)}
                        aria-label={`Move ${title} down`}
                        className="rounded-lg border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)] disabled:opacity-35"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleWidgetVisibility(id)}
                        aria-label={isHidden ? `Show ${title}` : `Hide ${title}`}
                        className={`rounded-lg border p-1.5 transition ${
                          isHidden
                            ? 'border-[var(--border-paper)] text-[var(--ink-muted)]'
                            : 'border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                        }`}
                      >
                        {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="border-t border-dashed border-[var(--border-dashed)] px-5 py-3 text-right">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-bold text-white hover:opacity-95"
          >
            {t('dashboard.done')}
          </button>
        </div>
      </div>
    </div>
  );
};
