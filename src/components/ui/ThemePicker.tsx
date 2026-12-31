import React from 'react';
import { Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { THEMES } from '../../data/themes';
import type { ThemeId } from '../../types';

interface ThemePickerProps {
  value: ThemeId;
  onChange: (theme: ThemeId) => void;
}

const THEME_SUB_ID: Record<ThemeId, string> = {
  'pastel-kawaii': 'Pink stroberi & mint teal',
  'sakura-garden': 'Merah muda sakura & hijau daun matcha',
  'matcha-days': 'Hijau matcha & karamel madu hangat',
  'creamy-cafe': 'Cokelat espresso & dusty berry',
  'minimal-mono': 'Hitam & Putih Bersih ala Notion',
  'burgundy-rose': 'Red Burgundy & Blush Pink',
  'cloud-blue': 'Biru Langit & Persik Hangat',
};

export const ThemePicker: React.FC<ThemePickerProps> = ({ value, onChange }) => {
  const { language } = useApp();
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {THEMES.map((theme) => {
        const active = value === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onChange(theme.id)}
            className={`group flex items-start gap-3 rounded-2xl border-2 p-3.5 text-left transition-all ${
              active
                ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)] shadow-sm'
                : 'border-[var(--border-paper)] bg-[var(--bg-card)] hover:border-[var(--border-dashed)]'
            }`}
          >
            <div className="grid grid-cols-2 gap-1 pt-0.5 shrink-0">
              {theme.swatches.map((hex) => (
                <span
                  key={hex}
                  className="h-4 w-4 rounded-full border border-black/10"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-round text-sm font-bold text-[var(--ink-primary)]">
                  {theme.name}
                </span>
                {active && (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
                {language === 'id' ? THEME_SUB_ID[theme.id] : theme.subtitle}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
