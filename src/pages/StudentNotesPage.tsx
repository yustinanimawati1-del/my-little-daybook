import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarClock,
  CalendarDays,
  Check,
  CheckSquare,
  Edit3,
  FolderOpen,
  GraduationCap,
  Plus,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createSampleStudentData } from '../data/studentSampleData';
import type {
  PriorityLevel,
  StudentExam,
  StudentFolder,
  StudentGrade,
  StudentHomework,
  StudentNote,
  StudentTimetableEntry,
} from '../types';
import { StationeryCard } from '../components/ui/StationeryCard';
import { BearMascot } from '../components/doodles/DoodleIcons';
import { StudentNoteEditor } from '../components/student/StudentNoteEditor';
import { toLocalDateKey } from '../utils/dateUtils';

type StudentTab = 'folders' | 'timetable' | 'homework' | 'grades';

const FOLDER_ICONS = ['🌿', '🎨', '📚', '🧪', '📐', '💻', '🌍', '🎵', '📝', '🔬'];
const PASTEL_COLORS = [
  '#ECF6EE',
  '#FDE8EE',
  '#FFF6DB',
  '#E9F2FA',
  '#F2ECFA',
  '#FFEFE2',
];

const WEEKDAYS_ID = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const WEEKDAYS_EN = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function getDaysUntil(dateStr: string, isId: boolean) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(`${dateStr}T00:00:00`).getTime();
  if (Number.isNaN(target)) return { days: 999, label: dateStr };
  const diff = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diff === 0) return { days: 0, label: isId ? 'Hari ini!' : 'Today!' };
  if (diff > 0) return { days: diff, label: isId ? `${diff} hari lagi` : `${diff} days left` };
  return { days: diff, label: isId ? 'Selesai' : 'Passed' };
}

export const StudentNotesPage: React.FC = () => {
  const { user, language, planner, updatePlanner, setActiveSection } = useApp();
  const isId = language === 'id';
  const darkMode = Boolean(user?.darkMode);

  const [tab, setTab] = useState<StudentTab>('folders');
  const [openedFolderId, setOpenedFolderId] = useState<string | null>(null);
  const [openedNoteId, setOpenedNoteId] = useState<string | null>(null);

  // Modals / forms state
  const [folderModalOpen, setFolderModalOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [folderIcon, setFolderIcon] = useState('📚');
  const [folderColor, setFolderColor] = useState(PASTEL_COLORS[0]);

  const [examModalOpen, setExamModalOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examTitle, setExamTitle] = useState('');
  const [examSubject, setExamSubject] = useState('');
  const [examDate, setExamDate] = useState(() => toLocalDateKey(new Date()));
  const [examTime, setExamTime] = useState('08:30');

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteFolderId, setNewNoteFolderId] = useState('');

  // Timetable form
  const [ttModalOpen, setTtModalOpen] = useState(false);
  const [editingTtId, setEditingTtId] = useState<string | null>(null);
  const [ttDay, setTtDay] = useState<1 | 2 | 3 | 4 | 5 | 6 | 7>(1);
  const [ttSubject, setTtSubject] = useState('');
  const [ttStart, setTtStart] = useState('08:00');
  const [ttEnd, setTtEnd] = useState('09:30');
  const [ttRoom, setTtRoom] = useState('');
  const [ttNote, setTtNote] = useState('');
  const [ttColor, setTtColor] = useState(PASTEL_COLORS[0]);

  // Homework form
  const [hwFilter, setHwFilter] = useState<'pending' | 'done'>('pending');
  const [hwTitle, setHwTitle] = useState('');
  const [hwFolderId, setHwFolderId] = useState('');
  const [hwDueDate, setHwDueDate] = useState(() => toLocalDateKey(new Date()));
  const [hwPriority, setHwPriority] = useState<PriorityLevel>('medium');

  // Grades form
  const [gradeTitle, setGradeTitle] = useState('');
  const [gradeFolderId, setGradeFolderId] = useState('');
  const [gradeScore, setGradeScore] = useState('');
  const [gradeWeight, setGradeWeight] = useState('');

  const folders = planner.studentFolders ?? [];
  const notes = planner.studentNotes ?? [];
  const exams = planner.studentExams ?? [];
  const timetable = planner.studentTimetable ?? [];
  const homework = planner.studentHomework ?? [];
  const grades = planner.studentGrades ?? [];

  // Seed sample student data once if all 6 stores are empty and not yet seeded
  useEffect(() => {
    if (
      !planner.studentSeeded &&
      folders.length === 0 &&
      notes.length === 0 &&
      exams.length === 0 &&
      timetable.length === 0 &&
      homework.length === 0 &&
      grades.length === 0
    ) {
      const sample = createSampleStudentData();
      updatePlanner((prev) => ({
        ...prev,
        ...sample,
      }));
    }
  }, [
    planner.studentSeeded,
    folders.length,
    notes.length,
    exams.length,
    timetable.length,
    homework.length,
    grades.length,
    updatePlanner,
  ]);

  const sortedExams = useMemo(() => {
    return [...exams].sort((a, b) => a.date.localeCompare(b.date));
  }, [exams]);

  const openedFolder = folders.find((f) => f.id === openedFolderId) ?? null;
  const openedNote = notes.find((n) => n.id === openedNoteId) ?? null;

  const gradeAverages = useMemo(() => {
    const map: Record<string, { sum: number; count: number; label: string }> = {};
    grades.forEach((g) => {
      const key = g.folderId || g.subject;
      const numMatch = g.score.match(/(\d+(\.\d+)?)/);
      const val = g.numericScore ?? (numMatch ? Number(numMatch[1]) : NaN);
      if (!map[key]) {
        map[key] = { sum: 0, count: 0, label: g.subject };
      }
      if (!Number.isNaN(val)) {
        map[key].sum += val;
        map[key].count += 1;
      }
    });
    return Object.entries(map).map(([k, v]) => ({
      key: k,
      subject: v.label,
      avg: v.count > 0 ? Math.round((v.sum / v.count) * 10) / 10 : null,
    }));
  }, [grades]);

  if (!user) return null;

  // If a note is open, render the full StudentNoteEditor
  if (openedNote) {
    const fName =
      folders.find((f) => f.id === openedNote.folderId)?.name ??
      (isId ? 'Catatan' : 'Notes');
    return (
      <div className="collage-grid-paper rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
        <StudentNoteEditor
          note={openedNote}
          folderName={fName}
          isId={isId}
          darkMode={darkMode}
          onBack={() => setOpenedNoteId(null)}
          onUpdateNote={(updated) =>
            updatePlanner((prev) => ({
              ...prev,
              studentNotes: (prev.studentNotes ?? []).map((n) =>
                n.id === updated.id ? updated : n,
              ),
            }))
          }
        />
      </div>
    );
  }

  const handleAddFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    const newFolder: StudentFolder = {
      id: `sf-${Date.now()}`,
      name: folderName.trim(),
      icon: folderIcon,
      color: folderColor,
      createdAt: new Date().toISOString(),
    };
    updatePlanner((prev) => ({
      ...prev,
      studentSeeded: true,
      studentFolders: [...(prev.studentFolders ?? []), newFolder],
    }));
    setFolderName('');
    setFolderModalOpen(false);
  };

  const handleDeleteFolder = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      studentSeeded: true,
      studentFolders: (prev.studentFolders ?? []).filter((f) => f.id !== id),
      studentNotes: (prev.studentNotes ?? []).filter((n) => n.folderId !== id),
    }));
    if (openedFolderId === id) setOpenedFolderId(null);
  };

  const handleSaveExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!examTitle.trim()) return;
    const payload: StudentExam = {
      id: editingExamId ?? `se-${Date.now()}`,
      title: examTitle.trim(),
      subject: examSubject.trim() || (isId ? 'Umum' : 'General'),
      date: examDate,
      time: examTime || undefined,
    };
    updatePlanner((prev) => {
      const cur = prev.studentExams ?? [];
      return {
        ...prev,
        studentSeeded: true,
        studentExams: editingExamId
          ? cur.map((ex) => (ex.id === editingExamId ? payload : ex))
          : [...cur, payload],
      };
    });
    setEditingExamId(null);
    setExamTitle('');
    setExamSubject('');
    setExamModalOpen(false);
  };

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newNoteTitle.trim() || (isId ? 'Catatan Baru' : 'New Note');
    const targetFolderId = newNoteFolderId || openedFolderId || folders[0]?.id || 'sf-general';
    const nowIso = new Date().toISOString();
    const newNote: StudentNote = {
      id: `sn-${Date.now()}`,
      folderId: targetFolderId,
      title,
      createdAt: nowIso,
      updatedAt: nowIso,
      pages: [
        {
          id: `snp-${Date.now()}`,
          typedContent: '',
          paperStyle: 'lined',
          paperColor: darkMode ? '#252220' : '#FFFDF4',
          strokes: [],
          words: [],
        },
      ],
    };
    updatePlanner((prev) => ({
      ...prev,
      studentSeeded: true,
      studentNotes: [newNote, ...(prev.studentNotes ?? [])],
    }));
    setNewNoteTitle('');
    setNoteModalOpen(false);
    setOpenedNoteId(newNote.id);
  };

  const handleSaveTimetable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ttSubject.trim()) return;
    const entry: StudentTimetableEntry = {
      id: editingTtId ?? `st-${Date.now()}`,
      day: ttDay,
      subject: ttSubject.trim(),
      startTime: ttStart,
      endTime: ttEnd,
      roomOrLink: ttRoom.trim() || undefined,
      teacherNote: ttNote.trim() || undefined,
      color: ttColor,
    };
    updatePlanner((prev) => {
      const cur = prev.studentTimetable ?? [];
      return {
        ...prev,
        studentSeeded: true,
        studentTimetable: editingTtId
          ? cur.map((t) => (t.id === editingTtId ? entry : t))
          : [...cur, entry],
      };
    });
    setEditingTtId(null);
    setTtSubject('');
    setTtRoom('');
    setTtNote('');
    setTtModalOpen(false);
  };

  const handleAddHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim()) return;
    const f = folders.find((x) => x.id === hwFolderId);
    const item: StudentHomework = {
      id: `sh-${Date.now()}`,
      title: hwTitle.trim(),
      folderId: f?.id,
      subject: f?.name ?? (isId ? 'Umum' : 'General'),
      dueDate: hwDueDate,
      priority: hwPriority,
      completed: false,
    };
    updatePlanner((prev) => ({
      ...prev,
      studentSeeded: true,
      studentHomework: [item, ...(prev.studentHomework ?? [])],
    }));
    setHwTitle('');
  };

  const handleAddGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeTitle.trim() || !gradeScore.trim()) return;
    const f = folders.find((x) => x.id === gradeFolderId);
    const numMatch = gradeScore.match(/(\d+(\.\d+)?)/);
    const item: StudentGrade = {
      id: `sg-${Date.now()}`,
      title: gradeTitle.trim(),
      folderId: f?.id,
      subject: f?.name ?? (isId ? 'Umum' : 'General'),
      score: gradeScore.trim(),
      numericScore: numMatch ? Number(numMatch[1]) : undefined,
      weight: gradeWeight ? Number(gradeWeight) : undefined,
      date: toLocalDateKey(new Date()),
    };
    updatePlanner((prev) => ({
      ...prev,
      studentSeeded: true,
      studentGrades: [item, ...(prev.studentGrades ?? [])],
    }));
    setGradeTitle('');
    setGradeScore('');
    setGradeWeight('');
  };

  const folderNotes = openedFolder
    ? notes.filter((n) => n.folderId === openedFolder.id)
    : [];

  return (
    <div className="collage-grid-paper space-y-5 rounded-3xl border border-[var(--border-paper)]/70 p-3 sm:p-5">
      {/* Header + 4 Tabs + Focus Timer Shortcut */}
      <div className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/95 p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
              {user?.showDoodles !== false ? (
                <BearMascot mood="study" size={40} />
              ) : (
                <GraduationCap className="h-5 w-5" strokeWidth={1.8} />
              )}
            </div>
            <div>
              <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
                {isId ? 'Catatan Belajar' : 'Student Notes'}
              </h1>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {isId
                  ? 'Folder materi, jadwal kelas, hitung mundur ujian, PR, dan nilai.'
                  : 'Study folders, timetable, exam countdowns, homework, and grades.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveSection('focus')}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-4 text-xs font-bold text-[var(--ink-primary)] transition hover:bg-[var(--accent-primary-soft)]"
          >
            <Timer className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{isId ? 'Timer Belajar' : 'Study Timer'}</span>
          </button>
        </div>

        {/* 4 Scrollable Tab Pills */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: 'folders', idLabel: 'Folder', enLabel: 'Folders', icon: FolderOpen },
              { id: 'timetable', idLabel: 'Jadwal', enLabel: 'Timetable', icon: CalendarDays },
              { id: 'homework', idLabel: 'Tugas & PR', enLabel: 'Homework', icon: CheckSquare },
              { id: 'grades', idLabel: 'Nilai', enLabel: 'Grades', icon: Award },
            ] as {
              id: StudentTab;
              idLabel: string;
              enLabel: string;
              icon: React.ComponentType<{ className?: string }>;
            }[]
          ).map((tItem) => {
            const Icon = tItem.icon;
            const active = tab === tItem.id;
            return (
              <button
                key={tItem.id}
                type="button"
                onClick={() => setTab(tItem.id)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold transition ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white shadow-xs'
                    : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{isId ? tItem.idLabel : tItem.enLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: FOLDER */}
      {tab === 'folders' && (
        <div className="space-y-5">
          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFolderModalOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3.5 text-xs font-bold text-[var(--ink-primary)] shadow-2xs hover:bg-[var(--bg-soft)]"
            >
              <Plus className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>{isId ? 'Kelas / Folder' : 'Class / Folder'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingExamId(null);
                setExamTitle('');
                setExamSubject(folders[0]?.name ?? '');
                setExamModalOpen(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] px-3.5 text-xs font-bold text-[var(--ink-primary)] shadow-2xs hover:bg-[var(--bg-soft)]"
            >
              <Plus className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>{isId ? 'Ujian' : 'Exam'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setNewNoteFolderId(openedFolderId || folders[0]?.id || '');
                setNoteModalOpen(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white shadow-xs hover:opacity-95"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Catatan Baru' : 'New Note'}</span>
            </button>
          </div>

          {/* Exam Countdowns */}
          <StationeryCard className="bg-[var(--bg-card)]/95">
            <h2 className="font-round mb-3 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
              <CalendarClock className="h-4 w-4 text-[var(--accent-primary)]" />
              <span>{isId ? 'Hitung Mundur Ujian' : 'Exam Countdowns'}</span>
            </h2>
            {sortedExams.length === 0 ? (
              <p className="text-xs text-[var(--ink-muted)]">
                {isId
                  ? 'Belum ada jadwal ujian. Tambahkan dengan tombol "+ Ujian".'
                  : 'No exams added yet. Use "+ Exam" above.'}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sortedExams.map((ex) => {
                  const cd = getDaysUntil(ex.date, isId);
                  return (
                    <div
                      key={ex.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3.5"
                    >
                      <div className="min-w-0">
                        <span className="inline-block rounded-full bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--ink-primary)]">
                          {cd.label}
                        </span>
                        <h3 className="mt-1.5 truncate text-sm font-bold text-[var(--ink-primary)]">
                          {ex.title}
                        </h3>
                        <p className="text-[11px] text-[var(--ink-secondary)]">
                          {ex.subject} · {ex.date}
                          {ex.time ? ` · ${ex.time}` : ''}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingExamId(ex.id);
                            setExamTitle(ex.title);
                            setExamSubject(ex.subject);
                            setExamDate(ex.date);
                            setExamTime(ex.time ?? '08:30');
                            setExamModalOpen(true);
                          }}
                          aria-label="Edit exam"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updatePlanner((prev) => ({
                              ...prev,
                              studentSeeded: true,
                              studentExams: (prev.studentExams ?? []).filter(
                                (item) => item.id !== ex.id,
                              ),
                            }))
                          }
                          aria-label="Delete exam"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-muted)] hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </StationeryCard>

          {/* My Folders or Inside Opened Folder */}
          {openedFolder ? (
            <StationeryCard className="bg-[var(--bg-card)]/95">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOpenedFolderId(null)}
                    className="min-h-[40px] rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 text-xs font-bold text-[var(--ink-primary)]"
                  >
                    ← {isId ? 'Semua Folder' : 'All Folders'}
                  </button>
                  <span className="text-xl">{openedFolder.icon}</span>
                  <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                    {openedFolder.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setNewNoteFolderId(openedFolder.id);
                    setNoteModalOpen(true);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isId ? 'Catatan' : 'Note'}</span>
                </button>
              </div>

              {folderNotes.length === 0 ? (
                <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
                  {isId
                    ? 'Belum ada catatan di folder ini. Ketuk "+ Catatan" untuk mulai menulis.'
                    : 'No notes in this folder yet. Tap "+ Note" to start.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {folderNotes.map((n) => (
                    <div
                      key={n.id}
                      className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-4 transition hover:border-[var(--accent-primary)]"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenedNoteId(n.id)}
                        className="text-left"
                      >
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
                          <h3 className="font-bold text-[var(--ink-primary)]">{n.title}</h3>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-xs text-[var(--ink-secondary)]">
                          {n.pages[0]?.typedContent ||
                            (isId ? 'Ketuk untuk membuka kanvas catatan...' : 'Tap to open note canvas...')}
                        </p>
                        <p className="mt-2 text-[11px] font-semibold text-[var(--ink-muted)]">
                          {n.pages.length} {isId ? 'halaman' : 'pages'}
                        </p>
                      </button>
                      <div className="flex justify-end border-t border-[var(--border-paper)]/60 pt-2">
                        <button
                          type="button"
                          onClick={() =>
                            updatePlanner((prev) => ({
                              ...prev,
                              studentSeeded: true,
                              studentNotes: (prev.studentNotes ?? []).filter(
                                (item) => item.id !== n.id,
                              ),
                            }))
                          }
                          aria-label="Delete note"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </StationeryCard>
          ) : (
            <StationeryCard className="bg-[var(--bg-card)]/95">
              <h2 className="font-round mb-3 flex items-center gap-2 text-base font-bold text-[var(--ink-primary)]">
                <FolderOpen className="h-4 w-4 text-[var(--accent-primary)]" />
                <span>{isId ? 'Folder Saya' : 'My Folders'}</span>
              </h2>
              {folders.length === 0 ? (
                <p className="py-8 text-center text-xs text-[var(--ink-muted)]">
                  {isId
                    ? 'Belum ada folder mata pelajaran. Ketuk "+ Kelas / Folder" di atas.'
                    : 'No subject folders yet. Tap "+ Class / Folder" above.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {folders.map((f) => {
                    const noteCount = notes.filter((n) => n.folderId === f.id).length;
                    const hwCount = homework.filter(
                      (h) => (h.folderId === f.id || h.subject === f.name) && !h.completed,
                    ).length;
                    return (
                      <div key={f.id} className="relative pt-2.5">
                        {/* Pastel Folder Tab Lip */}
                        <div
                          className="vision-collage-card ml-3 h-3 w-20 rounded-t-xl border border-b-0 border-[var(--border-paper)]"
                          style={{ '--card-pastel': f.color } as React.CSSProperties}
                        />
                        <div
                          className="vision-collage-card flex flex-col justify-between gap-3 rounded-2xl rounded-tl-none border border-[var(--border-paper)] p-4 shadow-[var(--shadow-paper)] transition hover:border-[var(--accent-primary)]"
                          style={{ '--card-pastel': f.color } as React.CSSProperties}
                        >
                          <button
                            type="button"
                            onClick={() => setOpenedFolderId(f.id)}
                            className="flex items-start gap-3 text-left"
                          >
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-card)]/90 text-xl">
                              {f.icon}
                            </span>
                            <div className="min-w-0">
                              <h3 className="truncate text-base font-bold text-[var(--ink-primary)]">
                                {f.name}
                              </h3>
                              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                                {noteCount} {isId ? 'catatan' : 'notes'} · {hwCount}{' '}
                                {isId ? 'tugas aktif' : 'active tasks'}
                              </p>
                            </div>
                          </button>
                          <div className="flex items-center justify-between border-t border-[var(--border-paper)]/60 pt-2">
                            <button
                              type="button"
                              onClick={() => setOpenedFolderId(f.id)}
                              className="text-xs font-bold text-[var(--accent-primary)] hover:underline"
                            >
                              {isId ? 'Buka Folder →' : 'Open Folder →'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteFolder(f.id)}
                              aria-label="Delete folder"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </StationeryCard>
          )}
        </div>
      )}

      {/* TAB 2: JADWAL (TIMETABLE) */}
      {tab === 'timetable' && (
        <StationeryCard className="bg-[var(--bg-card)]/95">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-round text-base font-bold text-[var(--ink-primary)]">
              {isId ? 'Jadwal Kelas Mingguan' : 'Weekly Class Timetable'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingTtId(null);
                setTtSubject('');
                setTtRoom('');
                setTtNote('');
                setTtModalOpen(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Tambah Jadwal' : 'Add Class'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6, 7].map((dayNum) => {
              const items = timetable
                .filter((t) => t.day === dayNum)
                .sort((a, b) => a.startTime.localeCompare(b.startTime));
              const dayName = isId ? WEEKDAYS_ID[dayNum - 1] : WEEKDAYS_EN[dayNum - 1];
              return (
                <div
                  key={dayNum}
                  className="rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                >
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                    {dayName}
                  </h3>
                  {items.length === 0 ? (
                    <p className="text-[11px] text-[var(--ink-muted)]">
                      {isId ? 'Tidak ada kelas' : 'No classes'}
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="vision-collage-card rounded-xl border border-[var(--border-paper)] p-2.5"
                          style={{ '--card-pastel': item.color } as React.CSSProperties}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold text-[var(--ink-primary)]">
                                {item.subject}
                              </p>
                              <p className="text-[11px] font-semibold text-[var(--ink-secondary)]">
                                {item.startTime} – {item.endTime}
                              </p>
                            </div>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingTtId(item.id);
                                  setTtDay(item.day);
                                  setTtSubject(item.subject);
                                  setTtStart(item.startTime);
                                  setTtEnd(item.endTime);
                                  setTtRoom(item.roomOrLink ?? '');
                                  setTtNote(item.teacherNote ?? '');
                                  setTtColor(item.color);
                                  setTtModalOpen(true);
                                }}
                                aria-label="Edit class"
                                className="rounded p-1 text-[var(--ink-secondary)]"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updatePlanner((prev) => ({
                                    ...prev,
                                    studentSeeded: true,
                                    studentTimetable: (prev.studentTimetable ?? []).filter(
                                      (t) => t.id !== item.id,
                                    ),
                                  }))
                                }
                                aria-label="Delete class"
                                className="rounded p-1 text-[var(--ink-muted)] hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                          {item.roomOrLink && (
                            <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                              📍 {item.roomOrLink}
                            </p>
                          )}
                          {item.teacherNote && (
                            <p className="mt-0.5 text-[11px] italic text-[var(--ink-muted)]">
                              {item.teacherNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </StationeryCard>
      )}

      {/* TAB 3: TUGAS & PR (HOMEWORK) */}
      {tab === 'homework' && (
        <StationeryCard className="bg-[var(--bg-card)]/95">
          <form onSubmit={handleAddHomework} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-5">
            <input
              type="text"
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder={isId ? 'Nama tugas atau PR...' : 'Homework or assignment...'}
              className="sm:col-span-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none"
            />
            <select
              value={hwFolderId}
              onChange={(e) => setHwFolderId(e.target.value)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
            >
              <option value="">{isId ? 'Umum' : 'General'}</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.icon} {f.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={hwDueDate}
              onChange={(e) => setHwDueDate(e.target.value)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
            />
            <div className="flex gap-2">
              <select
                value={hwPriority}
                onChange={(e) => setHwPriority(e.target.value as PriorityLevel)}
                className="flex-1 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-2 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <option value="high">{isId ? 'Tinggi' : 'High'}</option>
                <option value="medium">{isId ? 'Sedang' : 'Medium'}</option>
                <option value="low">{isId ? 'Rendah' : 'Low'}</option>
              </select>
              <button
                type="submit"
                disabled={!hwTitle.trim()}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3.5 text-xs font-bold text-white disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="mb-3 flex gap-2">
            <button
              type="button"
              onClick={() => setHwFilter('pending')}
              className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold ${
                hwFilter === 'pending'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
              }`}
            >
              {isId ? 'Belum Selesai' : 'Pending'} (
              {homework.filter((h) => !h.completed).length})
            </button>
            <button
              type="button"
              onClick={() => setHwFilter('done')}
              className={`min-h-[36px] rounded-full px-3.5 text-xs font-bold ${
                hwFilter === 'done'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-[var(--border-paper)] bg-[var(--bg-paper)] text-[var(--ink-secondary)]'
              }`}
            >
              {isId ? 'Selesai' : 'Completed'} (
              {homework.filter((h) => h.completed).length})
            </button>
          </div>

          <div className="space-y-2">
            {homework
              .filter((h) => (hwFilter === 'pending' ? !h.completed : h.completed))
              .map((h) => (
                <div
                  key={h.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                >
                  <button
                    type="button"
                    onClick={() =>
                      updatePlanner((prev) => ({
                        ...prev,
                        studentHomework: (prev.studentHomework ?? []).map((item) =>
                          item.id === h.id ? { ...item, completed: !item.completed } : item,
                        ),
                      }))
                    }
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                        h.completed
                          ? 'border-[var(--accent-secondary)] bg-[var(--accent-secondary)] text-white'
                          : 'border-[var(--border-paper)] bg-[var(--bg-card)]'
                      }`}
                    >
                      {h.completed && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-bold ${
                          h.completed
                            ? 'text-[var(--ink-muted)] line-through'
                            : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {h.title}
                      </p>
                      <p className="text-[11px] text-[var(--ink-secondary)]">
                        {h.subject} · {h.dueDate} ·{' '}
                        <span className="font-bold">
                          {h.priority === 'high'
                            ? isId
                              ? 'Tinggi'
                              : 'High'
                            : h.priority === 'low'
                              ? isId
                                ? 'Rendah'
                                : 'Low'
                              : isId
                                ? 'Sedang'
                                : 'Medium'}
                        </span>
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updatePlanner((prev) => ({
                        ...prev,
                        studentSeeded: true,
                        studentHomework: (prev.studentHomework ?? []).filter(
                          (item) => item.id !== h.id,
                        ),
                      }))
                    }
                    aria-label="Delete homework"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
          </div>
        </StationeryCard>
      )}

      {/* TAB 4: NILAI (GRADES) */}
      {tab === 'grades' && (
        <div className="space-y-4">
          {gradeAverages.length > 0 && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {gradeAverages.map((ga) => (
                <StationeryCard key={ga.key} className="bg-[var(--bg-card)]/95 p-3.5">
                  <p className="text-xs font-bold text-[var(--ink-secondary)]">{ga.subject}</p>
                  <p className="font-hand mt-1 text-3xl font-bold text-[var(--accent-primary)]">
                    {ga.avg !== null ? ga.avg : '—'}
                  </p>
                  <p className="text-[10px] text-[var(--ink-muted)]">
                    {isId ? 'Rata-rata nilai' : 'Average score'}
                  </p>
                </StationeryCard>
              ))}
            </div>
          )}

          <StationeryCard className="bg-[var(--bg-card)]/95">
            <form onSubmit={handleAddGrade} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input
                type="text"
                value={gradeTitle}
                onChange={(e) => setGradeTitle(e.target.value)}
                placeholder={isId ? 'Nama tugas / ujian...' : 'Assignment / exam...'}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none"
              />
              <select
                value={gradeFolderId}
                onChange={(e) => setGradeFolderId(e.target.value)}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
              >
                <option value="">{isId ? 'Umum' : 'General'}</option>
                {folders.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.icon} {f.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={gradeScore}
                onChange={(e) => setGradeScore(e.target.value)}
                placeholder={isId ? 'Skor (mis. 90/100 atau A)' : 'Score (e.g. 90/100 or A)'}
                className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm text-[var(--ink-primary)] outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  value={gradeWeight}
                  onChange={(e) => setGradeWeight(e.target.value)}
                  placeholder={isId ? 'Bobot %' : 'Weight %'}
                  className="w-24 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs text-[var(--ink-primary)] outline-none"
                />
                <button
                  type="submit"
                  disabled={!gradeTitle.trim() || !gradeScore.trim()}
                  className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3 text-xs font-bold text-white disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>{isId ? 'Tambah' : 'Add'}</span>
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {grades.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3"
                >
                  <div>
                    <p className="text-sm font-bold text-[var(--ink-primary)]">{g.title}</p>
                    <p className="text-[11px] text-[var(--ink-secondary)]">
                      {g.subject} · {g.date}
                      {g.weight ? ` · ${isId ? 'Bobot' : 'Weight'} ${g.weight}%` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[var(--accent-primary-soft)] px-3 py-1 text-xs font-bold text-[var(--ink-primary)]">
                      {g.score}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updatePlanner((prev) => ({
                          ...prev,
                          studentSeeded: true,
                          studentGrades: (prev.studentGrades ?? []).filter(
                            (item) => item.id !== g.id,
                          ),
                        }))
                      }
                      aria-label="Delete grade"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--ink-muted)] hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </StationeryCard>
        </div>
      )}

      {/* Modal: + Folder / Kelas */}
      {folderModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setFolderModalOpen(false)}
        >
          <div className="paper-card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {isId ? 'Folder / Kelas Baru' : 'New Folder / Class'}
              </h3>
              <button type="button" onClick={() => setFolderModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleAddFolder} className="space-y-3">
              <input
                type="text"
                required
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder={isId ? 'Nama mata pelajaran (mis. Biologi)...' : 'Subject name...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              <div className="flex flex-wrap gap-1.5">
                {FOLDER_ICONS.map((ic) => (
                  <button
                    key={ic}
                    type="button"
                    onClick={() => setFolderIcon(ic)}
                    className={`h-9 w-9 rounded-xl border text-lg ${
                      folderIcon === ic
                        ? 'border-[var(--accent-primary)] bg-[var(--bg-soft)]'
                        : 'border-[var(--border-paper)] bg-[var(--bg-paper)]'
                    }`}
                  >
                    {ic}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {PASTEL_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setFolderColor(hex)}
                    className={`h-7 w-7 rounded-full border ${
                      folderColor === hex ? 'ring-2 ring-[var(--accent-primary)]' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white"
              >
                {isId ? 'Simpan Folder' : 'Save Folder'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: + Ujian */}
      {examModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setExamModalOpen(false)}
        >
          <div className="paper-card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingExamId
                  ? isId
                    ? 'Edit Ujian'
                    : 'Edit Exam'
                  : isId
                    ? 'Tambah Ujian'
                    : 'Add Exam'}
              </h3>
              <button type="button" onClick={() => setExamModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveExam} className="space-y-3">
              <input
                type="text"
                required
                value={examTitle}
                onChange={(e) => setExamTitle(e.target.value)}
                placeholder={isId ? 'Nama ujian (mis. UTS Biologi)...' : 'Exam title...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                value={examSubject}
                onChange={(e) => setExamSubject(e.target.value)}
                placeholder={isId ? 'Mata pelajaran...' : 'Subject...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  required
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs"
                />
                <input
                  type="time"
                  value={examTime}
                  onChange={(e) => setExamTime(e.target.value)}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white"
              >
                {isId ? 'Simpan Ujian' : 'Save Exam'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: + Catatan Baru */}
      {noteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setNoteModalOpen(false)}
        >
          <div className="paper-card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {isId ? 'Catatan Belajar Baru' : 'New Study Note'}
              </h3>
              <button type="button" onClick={() => setNoteModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleCreateNote} className="space-y-3">
              <input
                type="text"
                required
                value={newNoteTitle}
                onChange={(e) => setNewNoteTitle(e.target.value)}
                placeholder={isId ? 'Judul catatan...' : 'Note title...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              {folders.length > 0 && (
                <select
                  value={newNoteFolderId}
                  onChange={(e) => setNewNoteFolderId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold"
                >
                  {folders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.icon} {f.name}
                    </option>
                  ))}
                </select>
              )}
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white"
              >
                {isId ? 'Buat & Buka Catatan' : 'Create & Open Note'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal: + Jadwal */}
      {ttModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
          onClick={() => setTtModalOpen(false)}
        >
          <div className="paper-card w-full max-w-sm p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {editingTtId
                  ? isId
                    ? 'Edit Jadwal'
                    : 'Edit Class'
                  : isId
                    ? 'Tambah Jadwal'
                    : 'Add Class'}
              </h3>
              <button type="button" onClick={() => setTtModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveTimetable} className="space-y-3">
              <select
                value={ttDay}
                onChange={(e) =>
                  setTtDay(Number(e.target.value) as 1 | 2 | 3 | 4 | 5 | 6 | 7)
                }
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold"
              >
                {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>
                    {isId ? WEEKDAYS_ID[d - 1] : WEEKDAYS_EN[d - 1]}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={ttSubject}
                onChange={(e) => setTtSubject(e.target.value)}
                placeholder={isId ? 'Mata pelajaran / kuliah...' : 'Subject...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="time"
                  value={ttStart}
                  onChange={(e) => setTtStart(e.target.value)}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs"
                />
                <input
                  type="time"
                  value={ttEnd}
                  onChange={(e) => setTtEnd(e.target.value)}
                  className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={ttRoom}
                onChange={(e) => setTtRoom(e.target.value)}
                placeholder={isId ? 'Ruang / link kelas (opsional)...' : 'Room / link (optional)...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={ttNote}
                onChange={(e) => setTtNote(e.target.value)}
                placeholder={isId ? 'Catatan guru/dosen (opsional)...' : 'Teacher note (optional)...'}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs"
              />
              <div className="flex gap-2">
                {PASTEL_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setTtColor(hex)}
                    className={`h-6 w-6 rounded-full border ${
                      ttColor === hex ? 'ring-2 ring-[var(--accent-primary)]' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <button
                type="submit"
                className="w-full min-h-[40px] rounded-xl bg-[var(--accent-primary)] text-xs font-bold text-white"
              >
                {isId ? 'Simpan Jadwal' : 'Save Class'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
