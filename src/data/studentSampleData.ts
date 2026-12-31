import type {
  StudentExam,
  StudentFolder,
  StudentGrade,
  StudentHomework,
  StudentNote,
  StudentTimetableEntry,
} from '../types';
import { addDays, toLocalDateKey } from '../utils/dateUtils';

export function createSampleStudentData() {
  const today = toLocalDateKey(new Date());
  const nowIso = new Date().toISOString();

  const studentFolders: StudentFolder[] = [
    {
      id: 'sf-biologi',
      name: 'Biologi',
      icon: '🌿',
      color: '#ECF6EE',
      createdAt: nowIso,
    },
    {
      id: 'sf-sejarah-seni',
      name: 'Sejarah Seni',
      icon: '🎨',
      color: '#FDE8EE',
      createdAt: nowIso,
    },
  ];

  const studentNotes: StudentNote[] = [
    {
      id: 'sn-sel-daun',
      folderId: 'sf-biologi',
      title: 'Sel dan Daun',
      createdAt: nowIso,
      updatedAt: nowIso,
      pages: [
        {
          id: 'snp-1',
          title: 'Struktur Sel Tumbuhan',
          typedContent:
            '1. Dinding sel: memberi bentuk kaku & perlindungan.\n2. Kloroplas: tempat fotosintesis berlangsung.\n3. Vakuola besar: menyimpan air dan cadangan makanan.',
          paperStyle: 'lined',
          paperColor: '#FFFDF4',
          strokes: [],
          words: [
            {
              id: 'sw-1',
              text: 'Catatan: Klorofil menyerap cahaya merah & biru!',
              x: 24,
              y: 28,
              color: '#2E7D5B',
              fontSize: 'md',
              width: 260,
            },
          ],
        },
        {
          id: 'snp-2',
          title: 'Penampang Melintang Daun',
          typedContent:
            'Epidermis atas -> Jaringan tiang (palisade) -> Jaringan bunga karang (spons) -> Stomata di epidermis bawah.',
          paperStyle: 'cornell',
          paperColor: '#FFFFFF',
          strokes: [],
          words: [
            {
              id: 'sw-2',
              text: 'Stomata membuka saat siang untuk pertukaran gas CO₂.',
              x: 185,
              y: 44,
              color: '#2563EB',
              fontSize: 'sm',
              width: 240,
            },
          ],
        },
      ],
    },
  ];

  const studentExams: StudentExam[] = [
    {
      id: 'se-uts-biologi',
      title: 'UTS Biologi',
      subject: 'Biologi',
      folderId: 'sf-biologi',
      date: addDays(today, 12),
      time: '08:30',
    },
    {
      id: 'se-ujian-lisan',
      title: 'Ujian Lisan',
      subject: 'Sejarah Seni',
      folderId: 'sf-sejarah-seni',
      date: addDays(today, 19),
      time: '10:00',
    },
  ];

  const studentTimetable: StudentTimetableEntry[] = [
    {
      id: 'st-1',
      day: 1,
      subject: 'Biologi',
      startTime: '08:00',
      endTime: '09:40',
      roomOrLink: 'Lab IPA 2',
      teacherNote: 'Bawa jas lab & buku catatan',
      color: '#ECF6EE',
    },
    {
      id: 'st-2',
      day: 3,
      subject: 'Sejarah Seni',
      startTime: '10:00',
      endTime: '11:30',
      roomOrLink: 'Ruang Studio B',
      teacherNote: 'Diskusi periode Renaisans',
      color: '#FDE8EE',
    },
  ];

  const studentHomework: StudentHomework[] = [
    {
      id: 'sh-1',
      title: 'Gambar struktur sel tumbuhan di buku catatan',
      folderId: 'sf-biologi',
      subject: 'Biologi',
      dueDate: addDays(today, 3),
      priority: 'high',
      completed: false,
    },
    {
      id: 'sh-2',
      title: 'Ringkasan 1 halaman tentang lukisan impresionis',
      folderId: 'sf-sejarah-seni',
      subject: 'Sejarah Seni',
      dueDate: addDays(today, 5),
      priority: 'medium',
      completed: false,
    },
  ];

  const studentGrades: StudentGrade[] = [
    {
      id: 'sg-1',
      title: 'Kuis Bab 1: Sel',
      folderId: 'sf-biologi',
      subject: 'Biologi',
      score: '92/100',
      numericScore: 92,
      maxScore: 100,
      weight: 20,
      date: addDays(today, -4),
    },
    {
      id: 'sg-2',
      title: 'Esai Apresiasi Seni',
      folderId: 'sf-sejarah-seni',
      subject: 'Sejarah Seni',
      score: '88/100',
      numericScore: 88,
      maxScore: 100,
      weight: 25,
      date: addDays(today, -2),
    },
  ];

  return {
    studentFolders,
    studentNotes,
    studentExams,
    studentTimetable,
    studentHomework,
    studentGrades,
    studentSeeded: true,
  };
}
