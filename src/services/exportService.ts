import { toJpeg } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { formatCurrency } from '../data/countries';
import type { PlannerSnapshot, UserProfile } from '../types';
import type { CreativeWorkspaceData } from '../types/creative';

export type PdfExportSection =
  | 'daily'
  | 'goals'
  | 'habits'
  | 'meals'
  | 'groceries'
  | 'budget'
  | 'notes'
  | 'reminders';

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

export async function exportElementAsJpg(
  element: HTMLElement,
  filename = `my-little-daybook-${new Date().toISOString().slice(0, 10)}.jpg`,
): Promise<void> {
  const bg =
    getComputedStyle(document.documentElement).getPropertyValue('--bg-page').trim() || '#FDF8F2';
  const dataUrl = await toJpeg(element, {
    quality: 0.94,
    pixelRatio: 2,
    backgroundColor: bg,
  });
  triggerDownload(dataUrl, filename);
}

export function exportSelectedContentAsPdf(
  user: UserProfile,
  planner: PlannerSnapshot,
  sections: PdfExportSection[],
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const maxLineWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed = 24) => {
    if (y + needed > pageHeight - 44) {
      doc.addPage();
      y = 52;
    }
  };

  const addHeading = (text: string) => {
    ensureSpace(34);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(70, 56, 58);
    doc.text(text, margin, y);
    y += 8;
    doc.setDrawColor(230, 210, 205);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  const addLine = (text: string, indent = 0) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(65, 55, 58);
    const wrapped = doc.splitTextToSize(text, maxLineWidth - indent) as string[];
    for (const line of wrapped) {
      ensureSpace(16);
      doc.text(line, margin + indent, y);
      y += 14;
    }
  };

  // Document Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(70, 56, 58);
  doc.text('My Little Daybook', margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(120, 105, 108);
  doc.text(
    `${user.displayName || 'Personal'}'s Journal · Exported ${new Date().toLocaleDateString()}`,
    margin,
    y,
  );
  y += 24;

  if (sections.includes('daily')) {
    addHeading('Daily Tasks & Schedule');
    const tasks = planner.dailyTasks ?? [];
    if (tasks.length === 0) {
      addLine('No tasks recorded.');
    } else {
      tasks.slice(0, 20).forEach((t) => {
        addLine(`[${t.completed ? 'x' : ' '}] (${t.priority.toUpperCase()}) ${t.title} — ${t.date}`);
      });
    }
    y += 8;
  }

  if (sections.includes('goals')) {
    addHeading('Goals');
    const goals = planner.goalItems ?? [];
    if (goals.length === 0) {
      addLine('No goals recorded.');
    } else {
      goals.forEach((g) => {
        addLine(`• ${g.title} [${g.term}-term · ${g.progress}% · ${g.status}]`);
      });
    }
    y += 8;
  }

  if (sections.includes('habits')) {
    addHeading('Habits');
    const habits = planner.habitItems ?? [];
    if (habits.length === 0) {
      addLine('No habits recorded.');
    } else {
      habits.forEach((h) => {
        addLine(`• ${h.title} (${h.frequency}) — ${h.completedDates.length} check-ins`);
      });
    }
    y += 8;
  }

  if (sections.includes('meals')) {
    addHeading('Meal Plan');
    const meals = planner.mealPlanItems ?? [];
    if (meals.length === 0) {
      addLine('No meals planned.');
    } else {
      meals.slice(0, 20).forEach((m) => {
        addLine(`• ${m.date} [${m.category}]: ${m.name} (${m.portions}p)`);
      });
    }
    y += 8;
  }

  if (sections.includes('groceries')) {
    addHeading('Grocery List');
    const groceries = planner.groceryItems ?? [];
    if (groceries.length === 0) {
      addLine('No grocery items.');
    } else {
      groceries.forEach((g) => {
        addLine(
          `[${g.purchased ? 'x' : ' '}] ${g.name} (${g.quantity}${g.unit ? ` ${g.unit}` : ''}) — ${g.category.toUpperCase()} · ${formatCurrency(g.estimatedPrice, user.currency)}`,
        );
      });
    }
    y += 8;
  }

  if (sections.includes('budget')) {
    addHeading('Budget Summary');
    addLine(`Monthly Limit: ${formatCurrency(planner.budget.monthlyBudget, user.currency)}`);
    addLine(`Income: ${formatCurrency(planner.budget.income, user.currency)}`);
    addLine(`Expenses: ${formatCurrency(planner.budget.expenses, user.currency)}`);
    addLine(`Savings: ${formatCurrency(planner.budget.savings, user.currency)}`);
    y += 8;
  }

  if (sections.includes('notes')) {
    addHeading('Notes');
    const notes = planner.notesList ?? [];
    if (notes.length === 0) {
      addLine('No notes saved.');
    } else {
      notes.slice(0, 15).forEach((n) => {
        addLine(`• ${n.title} [${n.category} · ${n.date}]`);
        if (n.content) addLine(n.content, 12);
      });
    }
    y += 8;
  }

  if (sections.includes('reminders')) {
    addHeading('Reminders');
    const reminders = (planner.reminderItems ?? []).filter((r) => !r.completed);
    if (reminders.length === 0) {
      addLine('No upcoming reminders.');
    } else {
      reminders.forEach((r) => {
        addLine(`• ${r.title} (${r.source}) — ${r.date} ${r.time}`);
      });
    }
  }

  const blob = doc.output('blob');
  const url = URL.createObjectURL(blob);
  triggerDownload(url, `my-little-daybook-${new Date().toISOString().slice(0, 10)}.pdf`, 5000);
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
