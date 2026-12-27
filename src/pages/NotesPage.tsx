import React, { useMemo, useState } from 'react';
import { Edit3, Pin, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { pickText } from '../i18n/translations';
import type { NoteCategory, NoteItem } from '../types';
import { formatDateByPreference, toLocalDateKey } from '../utils/dateUtils';
import { FlowerDoodle, NotebookDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';
import { PageIllustration } from '../components/ui/PageIllustration';

const NOTE_CATEGORIES: NoteCategory[] = [
  'Quick Notes',
  'Personal',
  'Ideas',
  'Meetings',
  'Shopping',
  'Journal',
];

export const NotesPage: React.FC = () => {
  const { user, language, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const [searchQuery, setSearchQuery] = useState('');
  const [catFilter, setCatFilter] = useState<'All' | NoteCategory>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NoteCategory>('Quick Notes');
  const [date, setDate] = useState(() => toLocalDateKey(new Date()));
  const [pinned, setPinned] = useState(false);

  if (!user) return null;

  const notes = planner.notesList ?? [];

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...notes]
      .filter((n) => (catFilter === 'All' ? true : n.category === catFilter))
      .filter((n) =>
        q
          ? n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.category.toLowerCase().includes(q)
          : true,
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.date.localeCompare(a.date);
      });
  }, [notes, catFilter, searchQuery]);

  const openNewNote = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setCategory(catFilter === 'All' ? 'Quick Notes' : catFilter);
    setDate(toLocalDateKey(new Date()));
    setPinned(false);
    setModalOpen(true);
  };

  const openEditNote = (note: NoteItem) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category);
    setDate(note.date);
    setPinned(note.pinned);
    setModalOpen(true);
  };

  const saveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) return;
    const item: NoteItem = {
      id: editingId ?? `note-${Date.now()}`,
      title: title.trim() || 'Untitled Note',
      content: content.trim(),
      category,
      pinned,
      date,
      updatedAt: new Date().toISOString(),
    };

    updatePlanner((prev) => {
      const current = prev.notesList ?? [];
      return {
        ...prev,
        notesList: editingId
          ? current.map((n) => (n.id === editingId ? item : n))
          : [item, ...current],
      };
    });
    setModalOpen(false);
  };

  const togglePin = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      notesList: (prev.notesList ?? []).map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned } : n,
      ),
    }));
  };

  const deleteNote = (id: string) => {
    if (!window.confirm('Delete this note?')) return;
    updatePlanner((prev) => ({
      ...prev,
      notesList: (prev.notesList ?? []).filter((n) => n.id !== id),
    }));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          <PageIllustration
            page="notes"
            alt={t('notes.title')}
            fallback={<NotebookDoodle size={38} className="shrink-0" />}
          />
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('notes.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {t('notes.subtitle')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openNewNote}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white hover:opacity-95 sm:self-center"
        >
          <Plus className="h-4 w-4" /> {t('notes.newNote')}
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('notes.searchPlaceholder')}
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] py-2 pr-3 pl-9 text-xs text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['All', ...NOTE_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(cat)}
              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                catFilter === cat
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--ink-primary)]'
                  : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
              }`}
            >
              {cat === 'All'
                ? tx('All', 'Semua')
                : cat === 'Quick Notes'
                  ? tx('Quick Notes', 'Catatan Cepat')
                  : cat === 'Personal'
                    ? tx('Personal', 'Pribadi')
                    : cat === 'Ideas'
                      ? tx('Ideas', 'Ide')
                      : cat === 'Meetings'
                        ? tx('Meetings', 'Rapat')
                        : cat === 'Shopping'
                          ? tx('Shopping', 'Belanja')
                          : tx('Journal', 'Jurnal')}
            </button>
          ))}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <StationeryCard className="p-8 text-center">
          <FlowerDoodle size={32} className="mx-auto mb-2" />
          <p className="text-sm font-semibold text-[var(--ink-secondary)]">
            {tx(
              'No matching notes yet. Click “New Note” to jot something down!',
              'Belum ada catatan. Klik “Catatan Baru” untuk mulai menulis!',
            )}
          </p>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note) => (
            <StationeryCard
              key={note.id}
              washi={note.pinned}
              washiColor="var(--accent-primary-soft)"
              className="flex flex-col justify-between"
            >
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <span className="rounded-full bg-[var(--bg-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-secondary)]">
                    {note.category === 'Quick Notes'
                      ? tx('Quick Notes', 'Catatan Cepat')
                      : note.category === 'Personal'
                        ? tx('Personal', 'Pribadi')
                        : note.category === 'Ideas'
                          ? tx('Ideas', 'Ide')
                          : note.category === 'Meetings'
                            ? tx('Meetings', 'Rapat')
                            : note.category === 'Shopping'
                              ? tx('Shopping', 'Belanja')
                              : tx('Journal', 'Jurnal')}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePin(note.id)}
                      aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                      className={`rounded-lg p-1.5 transition ${
                        note.pinned
                          ? 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                          : 'text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditNote(note)}
                      aria-label={`Edit ${note.title}`}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteNote(note.id)}
                      aria-label={`Delete ${note.title}`}
                      className="rounded-lg p-1.5 text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
                  {note.title}
                </h2>
                <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {note.content}
                </p>
              </div>

              <div className="mt-4 border-t border-dashed border-[var(--border-paper)] pt-2 text-[11px] text-[var(--ink-muted)]">
                {formatDateByPreference(note.date, user.dateFormat)}
              </div>
            </StationeryCard>
          ))}
        </div>
      )}

      {/* Note Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Note' : 'New Note'}
            className="paper-card w-full max-w-md p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingId ? tx('Edit Note', 'Edit Catatan') : t('notes.newNote')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveNote} className="space-y-3">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={tx('Note title...', 'Judul catatan...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Category', 'Kategori')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as NoteCategory)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  >
                    {NOTE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c === 'Quick Notes'
                          ? tx('Quick Notes', 'Catatan Cepat')
                          : c === 'Personal'
                            ? tx('Personal', 'Pribadi')
                            : c === 'Ideas'
                              ? tx('Ideas', 'Ide')
                              : c === 'Meetings'
                                ? tx('Meetings', 'Rapat')
                                : c === 'Shopping'
                                  ? tx('Shopping', 'Belanja')
                                  : tx('Journal', 'Jurnal')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Date', 'Tanggal')}
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <textarea
                rows={5}
                required
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={tx('Write your note...', 'Tulis catatanmu...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-xs leading-relaxed"
              />

              <label className="flex items-center gap-2 text-xs font-semibold text-[var(--ink-secondary)]">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                />
                {tx('Pin this note to the top', 'Sematkan catatan ini di atas')}
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {editingId ? tx('Save Note', 'Simpan Catatan') : tx('Create Note', 'Buat Catatan')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
