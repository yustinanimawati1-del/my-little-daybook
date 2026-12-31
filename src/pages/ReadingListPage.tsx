import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, Star, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ReadingBook, ReadingStatus } from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';

export const ReadingListPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const books = planner.readingList ?? [];

  const [filter, setFilter] = useState<'all' | ReadingStatus>('all');
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [status, setStatus] = useState<ReadingStatus>('want');
  const [rating, setRating] = useState(5);
  const [notes, setNotes] = useState('');

  if (!user) return null;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const book: ReadingBook = {
      id: `bk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      title: title.trim(),
      author: author.trim(),
      status,
      rating,
      notes: notes.trim(),
      updatedAt: new Date().toISOString(),
    };
    updatePlanner((prev) => ({
      ...prev,
      readingList: [book, ...(prev.readingList ?? [])],
    }));
    setTitle('');
    setAuthor('');
    setNotes('');
  };

  const updateBook = (id: string, partial: Partial<ReadingBook>) => {
    updatePlanner((prev) => ({
      ...prev,
      readingList: (prev.readingList ?? []).map((b) =>
        b.id === id ? { ...b, ...partial, updatedAt: new Date().toISOString() } : b,
      ),
    }));
  };

  const deleteBook = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      readingList: (prev.readingList ?? []).filter((b) => b.id !== id),
    }));
  };

  const filteredBooks = useMemo(() => {
    if (filter === 'all') return books;
    return books.filter((b) => b.status === filter);
  }, [books, filter]);

  const statusLabel = (s: ReadingStatus) => {
    if (s === 'want') return isId ? 'Ingin Dibaca' : 'Want to Read';
    if (s === 'reading') return isId ? 'Sedang Dibaca' : 'Reading';
    return isId ? 'Selesai' : 'Finished';
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
          <BookOpen className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <div>
          <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
            {isId ? 'Bacaan' : 'Reading List'}
          </h1>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {isId
              ? 'Catat buku favorit, progres membaca, rating bintang, dan ulasan singkat.'
              : 'Track your books, reading progress, star ratings, and short notes.'}
          </p>
        </div>
      </div>

      {/* Add Book */}
      <StationeryCard>
        <form onSubmit={handleAdd} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={isId ? 'Judul buku...' : 'Book title...'}
            className="lg:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder={isId ? 'Penulis...' : 'Author...'}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ReadingStatus)}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
          >
            <option value="want">{statusLabel('want')}</option>
            <option value="reading">{statusLabel('reading')}</option>
            <option value="finished">{statusLabel('finished')}</option>
          </select>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={isId ? 'Catatan singkat (opsional)...' : 'Short notes (optional)...'}
            className="sm:col-span-2 lg:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)]"
          />

          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--ink-secondary)]">Rating:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`${star} stars`}
              >
                <Star
                  className={`h-4 w-4 ${
                    star <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-[var(--ink-muted)]'
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{isId ? 'Tambah Buku' : 'Add Book'}</span>
          </button>
        </form>
      </StationeryCard>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'all', label: isId ? 'Semua' : 'All' },
            { id: 'want', label: statusLabel('want') },
            { id: 'reading', label: statusLabel('reading') },
            { id: 'finished', label: statusLabel('finished') },
          ] as { id: 'all' | ReadingStatus; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
              filter === tab.id
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Book Grid */}
      {filteredBooks.length === 0 ? (
        <StationeryCard>
          <div className="py-10 text-center">
            <BookOpen className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
              {isId ? 'Belum ada buku di daftar ini' : 'No books in this list yet'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => (
            <StationeryCard key={book.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <select
                    value={book.status}
                    onChange={(e) =>
                      updateBook(book.id, { status: e.target.value as ReadingStatus })
                    }
                    className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]"
                  >
                    <option value="want">{statusLabel('want')}</option>
                    <option value="reading">{statusLabel('reading')}</option>
                    <option value="finished">{statusLabel('finished')}</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => deleteBook(book.id)}
                    aria-label="Delete book"
                    className="text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="mt-2 text-sm font-bold text-[var(--ink-primary)]">{book.title}</h3>
                {book.author && (
                  <p className="text-xs text-[var(--ink-secondary)]">{book.author}</p>
                )}

                <div className="mt-2 flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => updateBook(book.id, { rating: star })}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          star <= book.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-[var(--ink-muted)]'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                {book.notes && (
                  <p className="mt-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs text-[var(--ink-secondary)]">
                    {book.notes}
                  </p>
                )}
              </div>
            </StationeryCard>
          ))}
        </div>
      )}
    </div>
  );
};
