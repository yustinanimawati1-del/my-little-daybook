import React, { useEffect, useRef, useState } from 'react';
import {
  Brain,
  CalendarDays,
  CheckSquare,
  Coins,
  FileText,
  MessageCircle,
  Send,
  ShoppingBasket,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/countries';
import type {
  BrainDumpItem,
  BudgetTransaction,
  CalendarEvent,
  ChatPlannerCard,
  ChatPlannerMessage,
  DailyTask,
  GroceryItem,
  NoteItem,
  PriorityLevel,
  ReminderItem,
} from '../types';
import { addDays, formatDateByPreference, toLocalDateKey } from '../utils/dateUtils';
import { StationeryCard } from '../components/ui/StationeryCard';

function parseAmount(raw: string): { amount: number; matched: string } | null {
  const m = raw.match(
    /(?:rp\.?\s*|\$\s*)?(\d+(?:[.,]\d{3})*(?:[.,]\d{1,2})?)\s*(rb|ribu|k|jt|juta)?\b/i,
  );
  if (!m) return null;
  const numStr = m[1].replace(/\.(?=\d{3}\b)/g, '').replace(',', '.');
  let amount = parseFloat(numStr);
  if (Number.isNaN(amount) || amount <= 0) return null;
  const suffix = (m[2] ?? '').toLowerCase();
  if (suffix === 'rb' || suffix === 'ribu' || suffix === 'k') amount *= 1000;
  if (suffix === 'jt' || suffix === 'juta') amount *= 1000000;
  return { amount, matched: m[0] };
}

function resolveScheduleDateTime(raw: string): {
  isSchedule: boolean;
  date: string;
  time: string;
  cleanedTitle: string;
} {
  const today = toLocalDateKey(new Date());
  const lower = raw.toLowerCase();
  let date = today;
  let hasDateCue = false;
  let cleaned = raw;

  if (/\b(besok|tomorrow)\b/i.test(lower)) {
    date = addDays(today, 1);
    hasDateCue = true;
    cleaned = cleaned.replace(/\b(besok|tomorrow)\b/gi, '');
  } else if (/\blusa\b/i.test(lower)) {
    date = addDays(today, 2);
    hasDateCue = true;
    cleaned = cleaned.replace(/\blusa\b/gi, '');
  } else if (/\b(hari ini|today)\b/i.test(lower)) {
    date = today;
    hasDateCue = true;
    cleaned = cleaned.replace(/\b(hari ini|today)\b/gi, '');
  } else {
    const dayMap: Record<string, number> = {
      minggu: 0,
      sunday: 0,
      senin: 1,
      monday: 1,
      selasa: 2,
      tuesday: 2,
      rabu: 3,
      wednesday: 3,
      kamis: 4,
      thursday: 4,
      jumat: 5,
      friday: 5,
      sabtu: 6,
      saturday: 6,
    };
    for (const [word, targetDow] of Object.entries(dayMap)) {
      const re = new RegExp(`\\b${word}\\b`, 'i');
      if (re.test(lower)) {
        const nowDow = new Date().getDay();
        const diff = (targetDow - nowDow + 7) % 7 || 7;
        date = addDays(today, diff);
        hasDateCue = true;
        cleaned = cleaned.replace(re, '');
        break;
      }
    }
  }

  let time = '';
  let hasTimeCue = false;
  const time24 = raw.match(/\b(?:jam|pukul|at)?\s*(\d{1,2})[:.](\d{2})\b/i);
  const timeAmPm = raw.match(/\b(?:at\s+)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)\b/i);
  const timeJam = raw.match(/\b(?:jam|pukul)\s*(\d{1,2})\b/i);

  if (timeAmPm) {
    let hr = parseInt(timeAmPm[1], 10);
    const min = timeAmPm[2] ? parseInt(timeAmPm[2], 10) : 0;
    const ampm = timeAmPm[3].toLowerCase();
    if (ampm === 'pm' && hr < 12) hr += 12;
    if (ampm === 'am' && hr === 12) hr = 0;
    time = `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    hasTimeCue = true;
    cleaned = cleaned.replace(timeAmPm[0], '');
  } else if (time24) {
    const hr = Math.min(23, parseInt(time24[1], 10));
    const min = Math.min(59, parseInt(time24[2], 10));
    time = `${String(hr).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    hasTimeCue = true;
    cleaned = cleaned.replace(time24[0], '');
  } else if (timeJam) {
    const hr = Math.min(23, parseInt(timeJam[1], 10));
    time = `${String(hr).padStart(2, '0')}:00`;
    hasTimeCue = true;
    cleaned = cleaned.replace(timeJam[0], '');
  }

  cleaned = cleaned
    .replace(/\b(at|on|jam|pukul)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  return {
    isSchedule: hasDateCue || hasTimeCue,
    date,
    time: time || '09:00',
    cleanedTitle: cleaned || raw.trim(),
  };
}

export const ChatPlannerPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const messages = planner.chatMessages ?? [];

  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (!user) return null;

  const renderCardIcon = (kind: ChatPlannerCard['kind']) => {
    if (kind === 'event') return <CalendarDays className="h-4 w-4 text-[var(--accent-primary)]" />;
    if (kind === 'expense' || kind === 'income')
      return <Coins className="h-4 w-4 text-[var(--accent-primary)]" />;
    if (kind === 'grocery') return <ShoppingBasket className="h-4 w-4 text-[var(--accent-primary)]" />;
    if (kind === 'brain') return <Brain className="h-4 w-4 text-[var(--accent-primary)]" />;
    if (kind === 'note') return <FileText className="h-4 w-4 text-[var(--accent-primary)]" />;
    if (kind === 'recap') return <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />;
    return <CheckSquare className="h-4 w-4 text-[var(--accent-primary)]" />;
  };

  const handleSend = (rawOverride?: string) => {
    const raw = (rawOverride ?? input).trim();
    if (!raw) return;
    if (!rawOverride) setInput('');

    const nowIso = new Date().toISOString();
    const todayKey = toLocalDateKey(new Date());
    const userMsg: ChatPlannerMessage = {
      id: `cm-u-${Date.now()}`,
      sender: 'user',
      text: raw,
      timestamp: nowIso,
    };

    const lower = raw.toLowerCase();

    updatePlanner((prev) => {
      let next = { ...prev };
      let assistantMsg: ChatPlannerMessage;

      // 1. Recap / Summary
      if (/\b(rekap|recap|ringkasan|summary)\b/i.test(lower)) {
        const todaysTasks = (prev.dailyTasks ?? []).filter((t) => t.date === todayKey);
        const doneTasks = todaysTasks.filter((t) => t.completed).length;
        const todaysSpend = (prev.budgetTransactions ?? [])
          .filter((tx) => tx.type === 'expense' && tx.date === todayKey)
          .reduce((s, tx) => s + tx.amount, 0);
        const habitsDone = (prev.habitItems ?? []).filter((h) =>
          h.completedDates.includes(todayKey),
        ).length;
        const bookCount = (prev.bookJournalEntries ?? []).length;

        assistantMsg = {
          id: `cm-a-${Date.now() + 1}`,
          sender: 'assistant',
          text: isId
            ? `Hai ${user.displayName || 'Sahabat'}! Ini ringkasan harimu:`
            : `Hi ${user.displayName || 'Friend'}! Here is your day recap:`,
          timestamp: new Date().toISOString(),
          card: {
            kind: 'recap',
            title: isId ? 'Rekap Hari Ini' : "Today's Recap",
            badge: formatDateByPreference(todayKey, user.dateFormat),
            details: [
              isId
                ? `Tugas selesai: ${doneTasks} / ${todaysTasks.length}`
                : `Tasks done: ${doneTasks} / ${todaysTasks.length}`,
              isId
                ? `Pengeluaran hari ini: ${formatCurrency(todaysSpend, user.currency)}`
                : `Spent today: ${formatCurrency(todaysSpend, user.currency)}`,
              isId
                ? `Kebiasaan selesai: ${habitsDone}`
                : `Habits completed: ${habitsDone}`,
              isId
                ? `Halaman Jurnal Buku: ${bookCount}`
                : `Book Journal pages: ${bookCount}`,
            ],
          },
        };
      }
      // 2. Brain Dump ("ide:" / "idea:")
      else if (lower.startsWith('ide:') || lower.startsWith('idea:')) {
        const content = raw.replace(/^(ide|idea):\s*/i, '').trim() || raw;
        const item: BrainDumpItem = {
          id: `bd-${Date.now()}`,
          text: content,
          color: '#FDE8EE',
          favorite: false,
          movedToDaily: false,
          createdAt: nowIso,
        };
        next = { ...next, brainDumpItems: [item, ...(prev.brainDumpItems ?? [])] };
        assistantMsg = {
          id: `cm-a-${Date.now() + 1}`,
          sender: 'assistant',
          text: isId ? 'Ide disimpan ke Brain Dump!' : 'Saved your idea to Brain Dump!',
          timestamp: new Date().toISOString(),
          card: {
            kind: 'brain',
            title: content,
            badge: 'Brain Dump',
          },
        };
      }
      // 3. Notes ("catatan:" / "note:" / "journal:")
      else if (
        lower.startsWith('catatan:') ||
        lower.startsWith('note:') ||
        lower.startsWith('journal:')
      ) {
        const content = raw.replace(/^(catatan|note|journal):\s*/i, '').trim() || raw;
        const note: NoteItem = {
          id: `note-${Date.now()}`,
          title: content.slice(0, 48),
          content,
          category: 'Quick Notes',
          pinned: false,
          date: todayKey,
          updatedAt: nowIso,
        };
        next = { ...next, notesList: [note, ...(prev.notesList ?? [])] };
        assistantMsg = {
          id: `cm-a-${Date.now() + 1}`,
          sender: 'assistant',
          text: isId ? 'Tersimpan ke Catatan!' : 'Saved to Notes!',
          timestamp: new Date().toISOString(),
          card: {
            kind: 'note',
            title: note.title,
            badge: isId ? 'Catatan' : 'Notes',
          },
        };
      }
      // 4. Grocery prefix ("belanja:" / "grocery:" / "groceries:")
      else if (
        lower.startsWith('belanja:') ||
        lower.startsWith('grocery:') ||
        lower.startsWith('groceries:')
      ) {
        const listRaw = raw.replace(/^(belanja|grocery|groceries):\s*/i, '');
        const names = listRaw
          .split(/,|\bdan\b|\band\b/i)
          .map((s) => s.trim())
          .filter(Boolean);
        const added: GroceryItem[] = names.map((n, i) => ({
          id: `groc-${Date.now()}-${i}`,
          name: n,
          quantity: '1',
          unit: '',
          estimatedPrice: 0,
          category: 'need',
          purchased: false,
          notes: '',
        }));
        const nextItems = [...added, ...(prev.groceryItems ?? [])];
        next = {
          ...next,
          groceryItems: nextItems,
          groceries: nextItems.slice(0, 4).map((g) => ({
            id: g.id,
            name: g.name,
            quantity: g.quantity,
            estimatedPrice: g.estimatedPrice,
            category: g.category,
            purchased: g.purchased,
          })),
        };
        assistantMsg = {
          id: `cm-a-${Date.now() + 1}`,
          sender: 'assistant',
          text: isId
            ? `${added.length} item ditambahkan ke Daftar Belanja.`
            : `Added ${added.length} item(s) to your Grocery List.`,
          timestamp: new Date().toISOString(),
          card: {
            kind: 'grocery',
            title: names.join(', '),
            badge: isId ? 'Daftar Belanja' : 'Groceries',
          },
        };
      }
      // 5. Budget: Income or Expense (when amount is present and not a time-only expression)
      else if (
        parseAmount(raw) &&
        (/\b(beli|makan|kopi|jajan|bayar|spent|lunch|dinner|coffee|snack|rp|rb|ribu|k|jt|juta|pemasukan|gaji|terima|income|received|earned)\b/i.test(
          lower,
        ) ||
          /\$/.test(raw))
      ) {
        const parsed = parseAmount(raw)!;
        const isIncome = /\b(pemasukan|gaji|terima|income|received|earned)\b/i.test(lower);
        const title =
          raw
            .replace(parsed.matched, '')
            .replace(/\b(spent|on|beli|bayar|pemasukan|income|received)\b/gi, '')
            .replace(/\s+/g, ' ')
            .trim() || (isIncome ? (isId ? 'Pemasukan' : 'Income') : isId ? 'Pengeluaran' : 'Expense');

        const tx: BudgetTransaction = {
          id: `tx-${Date.now()}`,
          title,
          amount: parsed.amount,
          type: isIncome ? 'income' : 'expense',
          category: 'Chat Planner',
          date: todayKey,
        };
        const nextExpenses = (prev.budget.expenses ?? 0) + (isIncome ? 0 : parsed.amount);
        const nextIncome = (prev.budget.income ?? 0) + (isIncome ? parsed.amount : 0);
        const remaining = (prev.budget.monthlyBudget ?? 0) - nextExpenses;

        next = {
          ...next,
          budgetTransactions: [tx, ...(prev.budgetTransactions ?? [])],
          budget: {
            ...prev.budget,
            expenses: nextExpenses,
            income: nextIncome,
          },
        };
        assistantMsg = {
          id: `cm-a-${Date.now() + 1}`,
          sender: 'assistant',
          text: isIncome
            ? isId
              ? `Pemasukan ${formatCurrency(parsed.amount, user.currency)} tercatat!`
              : `Logged ${formatCurrency(parsed.amount, user.currency)} income!`
            : isId
              ? `Tercatat ${formatCurrency(parsed.amount, user.currency)} untuk ${title}.${
                  prev.budget.monthlyBudget > 0
                    ? ` Sisa budget bulan ini: ${formatCurrency(remaining, user.currency)}.`
                    : ''
                }`
              : `Noted ${formatCurrency(parsed.amount, user.currency)} for ${title}.${
                  prev.budget.monthlyBudget > 0
                    ? ` You have ${formatCurrency(remaining, user.currency)} left this month.`
                    : ''
                }`,
          timestamp: new Date().toISOString(),
          card: {
            kind: isIncome ? 'income' : 'expense',
            title,
            subtitle: `${isIncome ? '+' : '-'}${formatCurrency(parsed.amount, user.currency)}`,
            badge: isId ? 'Keuangan' : 'Budget',
          },
        };
      }
      // 6. Calendar Event / Reminder ("besok", "friday", "at 3pm", "jam 15")
      else if (resolveScheduleDateTime(raw).isSchedule) {
        const sched = resolveScheduleDateTime(raw);
        const newEvent: CalendarEvent = {
          id: `ev-${Date.now()}`,
          title: sched.cleanedTitle,
          date: sched.date,
          startTime: sched.time,
          allDay: false,
          category: 'appointment',
          color: '#F7B7C8',
          recurrence: 'none',
        };
        const newReminder: ReminderItem = {
          id: `rem-${Date.now()}`,
          title: sched.cleanedTitle,
          date: sched.date,
          time: sched.time,
          source: 'Calendar',
          repeat: 'none',
          completed: false,
        };
        next = {
          ...next,
          calendarEvents: [newEvent, ...(prev.calendarEvents ?? [])],
          reminderItems: [newReminder, ...(prev.reminderItems ?? [])],
        };
        assistantMsg = {
          id: `cm-a-${Date.now() + 1}`,
          sender: 'assistant',
          text: isId
            ? 'Jadwal ditambahkan ke Kalender & Pengingat!'
            : 'Added to your Calendar & Reminders!',
          timestamp: new Date().toISOString(),
          card: {
            kind: 'event',
            title: sched.cleanedTitle,
            subtitle: `${formatDateByPreference(sched.date, user.dateFormat)} · ${sched.time}`,
            badge: isId ? 'Kalender' : 'Calendar',
          },
        };
      }
      // 7. Default -> Daily Planner Task
      else {
        const newTask: DailyTask = {
          id: `task-${Date.now()}`,
          title: raw,
          date: todayKey,
          priority: 'medium',
          category: 'Chat Planner',
          completed: false,
          recurrence: 'none',
        };
        next = {
          ...next,
          dailyTasks: [newTask, ...(prev.dailyTasks ?? [])],
          priorities: [
            {
              id: newTask.id,
              title: newTask.title,
              priority: 'medium' as PriorityLevel,
              completed: false,
              category: 'Chat Planner',
            },
            ...(prev.priorities ?? []),
          ].slice(0, 6),
        };
        assistantMsg = {
          id: `cm-a-${Date.now() + 1}`,
          sender: 'assistant',
          text: isId ? 'Ditambahkan ke Rencana Harian!' : 'Added to Today’s List!',
          timestamp: new Date().toISOString(),
          card: {
            kind: 'task',
            title: raw,
            badge: isId ? 'Rencana Harian' : 'Daily',
          },
        };
      }

      return {
        ...next,
        chatMessages: [...(prev.chatMessages ?? []), userMsg, assistantMsg],
      };
    });
  };

  const quickChips = isId
    ? [
        'Rekap hari ini',
        'Dokter gigi besok jam 15:00',
        'Makan siang 35rb',
        'Belanja: susu, roti, telur',
        'Ide: tema jurnal pastel',
      ]
    : [
        'Recap my day',
        'Dentist Friday at 3pm',
        'spent 14 on lunch',
        'grocery: milk, bread, eggs',
        'idea: cozy sticker pack',
      ];

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
            <MessageCircle className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              Chat Planner
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Ketik seperti nge-chat biasa — jadwal, pengeluaran, belanja, ide, & rekap harian otomatis tersimpan.'
                : 'Like a chat, but a planner — just type it and it knows where it goes.'}
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={() =>
              updatePlanner((prev) => ({
                ...prev,
                chatMessages: [],
              }))
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--ink-secondary)] hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{isId ? 'Bersihkan Chat' : 'Clear Chat'}</span>
          </button>
        )}
      </div>

      {/* Chat Feed */}
      <StationeryCard className="flex min-h-[380px] max-h-[58vh] flex-col justify-between p-4 sm:p-5">
        <div className="flex-1 space-y-3.5 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center text-center">
              <Sparkles className="h-9 w-9 text-[var(--accent-primary)]" strokeWidth={1.5} />
              <p className="font-hand mt-2 text-2xl font-bold text-[var(--ink-primary)]">
                {isId ? 'Just type it. Aku atur sisanya!' : 'Just type it. It knows where it goes.'}
              </p>
              <p className="mt-1 max-w-md text-xs text-[var(--ink-secondary)]">
                {isId
                  ? 'Coba ketik jadwal, pengeluaran, daftar belanja, ide, atau minta rekap hari ini.'
                  : 'Try typing a schedule, expense, grocery list, idea, or ask for your day recap.'}
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] space-y-2 rounded-2xl px-4 py-2.5 text-sm ${
                      isUser
                        ? 'bg-[var(--accent-primary)] text-white rounded-br-sm'
                        : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-primary)] rounded-bl-sm'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.text}</p>
                    {msg.card && (
                      <div className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] p-3 text-xs text-[var(--ink-primary)]">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 font-bold">
                            {renderCardIcon(msg.card.kind)}
                            <span>{msg.card.title}</span>
                          </div>
                          {msg.card.badge && (
                            <span className="rounded-full bg-[var(--bg-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                              {msg.card.badge}
                            </span>
                          )}
                        </div>
                        {msg.card.subtitle && (
                          <div className="mt-1 text-[11px] font-semibold text-[var(--ink-secondary)]">
                            {msg.card.subtitle}
                          </div>
                        )}
                        {msg.card.details && msg.card.details.length > 0 && (
                          <ul className="mt-2 space-y-1 border-t border-dashed border-[var(--border-dashed)] pt-2 text-[11px] text-[var(--ink-secondary)]">
                            {msg.card.details.map((d, i) => (
                              <li key={i}>• {d}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5 border-t border-dashed border-[var(--border-dashed)] pt-3">
          {quickChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleSend(chip)}
              className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1 text-[11px] font-semibold text-[var(--ink-secondary)] transition hover:bg-[var(--bg-soft)] hover:text-[var(--ink-primary)]"
            >
              {chip}
            </button>
          ))}
        </div>
      </StationeryCard>

      {/* Bottom Chat Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="paper-card flex items-center gap-2 p-2.5 sm:p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isId
              ? 'Ketik apa saja... (mis. "Dokter gigi besok jam 15:00" atau "Makan siang 35rb")'
              : 'Just type anything... (e.g. "Dentist Friday at 3pm" or "spent 14 on lunch")'
          }
          className="flex-1 rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper)] px-4 py-2.5 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          aria-label="Send message"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-xs transition hover:opacity-95 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
