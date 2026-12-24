import type { AppLanguage } from '../types';

export type TranslationKey =
  | 'app.tagline'
  | 'nav.dashboard'
  | 'nav.daily'
  | 'nav.calendar'
  | 'nav.goals'
  | 'nav.habits'
  | 'nav.meals'
  | 'nav.groceries'
  | 'nav.budget'
  | 'nav.notes'
  | 'nav.reminders'
  | 'nav.photos'
  | 'nav.stickers'
  | 'nav.collection'
  | 'nav.trash'
  | 'nav.settings'
  | 'nav.more'
  | 'nav.signOut'
  | 'topbar.theme'
  | 'topbar.export'
  | 'topbar.synced'
  | 'topbar.offline'
  | 'topbar.syncing'
  | 'topbar.syncFailed'
  | 'greeting.morning'
  | 'greeting.afternoon'
  | 'greeting.evening'
  | 'dashboard.personalize'
  | 'dashboard.schedule'
  | 'dashboard.priorities'
  | 'dashboard.habits'
  | 'dashboard.goals'
  | 'dashboard.reminders'
  | 'dashboard.meals'
  | 'dashboard.groceries'
  | 'dashboard.budget'
  | 'dashboard.quote'
  | 'dashboard.addPriorityPlaceholder'
  | 'settings.title'
  | 'settings.subtitle'
  | 'settings.appearance'
  | 'settings.profileRegion'
  | 'settings.language'
  | 'settings.languageHint'
  | 'settings.country'
  | 'settings.region'
  | 'settings.displayName'
  | 'settings.firstDayAndDate'
  | 'settings.notifications'
  | 'settings.dataSync'
  | 'settings.exportBackup'
  | 'settings.account'
  | 'settings.saved'
  | 'common.save'
  | 'common.cancel'
  | 'common.today'
  | 'common.add';

const EN: Record<TranslationKey, string> = {
  'app.tagline': 'A Little Journal for Your Everyday Life',
  'nav.dashboard': 'Home Dashboard',
  'nav.daily': 'Daily Planner',
  'nav.calendar': 'Calendar',
  'nav.goals': 'Goals',
  'nav.habits': 'Habit Tracker',
  'nav.meals': 'Meal Planner',
  'nav.groceries': 'Grocery List',
  'nav.budget': 'Budget Tracker',
  'nav.notes': 'Notes',
  'nav.reminders': 'Reminders',
  'nav.photos': 'Photo Journal',
  'nav.stickers': 'Sticker Studio',
  'nav.collection': 'My Collection',
  'nav.trash': 'Trash',
  'nav.settings': 'Settings',
  'nav.more': 'More',
  'nav.signOut': 'Sign out',
  'topbar.theme': 'Theme',
  'topbar.export': 'Export',
  'topbar.synced': 'Synced',
  'topbar.offline': 'Offline',
  'topbar.syncing': 'Syncing...',
  'topbar.syncFailed': 'Sync Failed',
  'greeting.morning': 'Good morning',
  'greeting.afternoon': 'Good afternoon',
  'greeting.evening': 'Good evening',
  'dashboard.personalize': 'Personalize Dashboard',
  'dashboard.schedule': 'Today’s Schedule',
  'dashboard.priorities': 'Today’s Priorities',
  'dashboard.habits': 'Habit Progress',
  'dashboard.goals': 'Goal Progress',
  'dashboard.reminders': 'Upcoming Reminders',
  'dashboard.meals': 'Today’s Meal Plan',
  'dashboard.groceries': 'Grocery List',
  'dashboard.budget': 'Budget Summary',
  'dashboard.quote': 'Daily Inspiration',
  'dashboard.addPriorityPlaceholder': 'Add a priority...',
  'settings.title': 'Settings',
  'settings.subtitle': 'Customize your stationery theme, fonts, profile, language, and calendar preferences.',
  'settings.appearance': 'Appearance & Themes',
  'settings.profileRegion': 'Profile, Country & Language',
  'settings.language': 'Journal Language',
  'settings.languageHint': 'Automatically updates when you change your country, or choose manually.',
  'settings.country': 'Country',
  'settings.region': 'Region / State',
  'settings.displayName': 'Display Name',
  'settings.firstDayAndDate': 'First Day of Week & Date Format',
  'settings.notifications': 'Notifications & Reminders',
  'settings.dataSync': 'Data & Cloud Sync',
  'settings.exportBackup': 'Export & Backup',
  'settings.account': 'Account',
  'settings.saved': 'Saved',
  'common.save': 'Save',
  'common.cancel': 'Cancel',
  'common.today': 'Today',
  'common.add': 'Add',
};

const ID: Partial<Record<TranslationKey, string>> = {
  'app.tagline': 'Jurnal Kecil untuk Kehidupan Sehari-hari',
  'nav.dashboard': 'Beranda',
  'nav.daily': 'Rencana Harian',
  'nav.calendar': 'Kalender',
  'nav.goals': 'Target & Impian',
  'nav.habits': 'Pelacak Kebiasaan',
  'nav.meals': 'Rencana Makan',
  'nav.groceries': 'Daftar Belanja',
  'nav.budget': 'Catatan Keuangan',
  'nav.notes': 'Catatan',
  'nav.reminders': 'Pengingat',
  'nav.photos': 'Jurnal Foto',
  'nav.stickers': 'Studio Stiker',
  'nav.collection': 'Koleksi Saya',
  'nav.trash': 'Sampah',
  'nav.settings': 'Pengaturan',
  'nav.more': 'Lainnya',
  'nav.signOut': 'Keluar',
  'topbar.theme': 'Tema',
  'topbar.export': 'Ekspor',
  'topbar.synced': 'Tersinkron',
  'topbar.offline': 'Offline',
  'topbar.syncing': 'Menyinkronkan...',
  'topbar.syncFailed': 'Gagal Sinkron',
  'greeting.morning': 'Selamat pagi',
  'greeting.afternoon': 'Selamat siang',
  'greeting.evening': 'Selamat malam',
  'dashboard.personalize': 'Atur Beranda',
  'dashboard.schedule': 'Jadwal Hari Ini',
  'dashboard.priorities': 'Prioritas Hari Ini',
  'dashboard.habits': 'Progres Kebiasaan',
  'dashboard.goals': 'Progres Target',
  'dashboard.reminders': 'Pengingat Mendatang',
  'dashboard.meals': 'Menu Hari Ini',
  'dashboard.groceries': 'Daftar Belanja',
  'dashboard.budget': 'Ringkasan Anggaran',
  'dashboard.quote': 'Inspirasi Hari Ini',
  'dashboard.addPriorityPlaceholder': 'Tambah prioritas baru...',
  'settings.title': 'Pengaturan',
  'settings.subtitle': 'Sesuaikan tema alat tulis, font, profil, bahasa, dan preferensi kalender Anda.',
  'settings.appearance': 'Tampilan & Tema',
  'settings.profileRegion': 'Profil, Negara & Bahasa',
  'settings.language': 'Bahasa Jurnal',
  'settings.languageHint': 'Otomatis berubah mengikuti negara asal, atau pilih sendiri.',
  'settings.country': 'Negara',
  'settings.region': 'Provinsi / Wilayah',
  'settings.displayName': 'Nama Panggilan',
  'settings.firstDayAndDate': 'Hari Pertama & Format Tanggal',
  'settings.notifications': 'Notifikasi & Pengingat',
  'settings.dataSync': 'Data & Sinkronisasi Cloud',
  'settings.exportBackup': 'Ekspor & Cadangan',
  'settings.account': 'Akun',
  'settings.saved': 'Tersimpan',
  'common.save': 'Simpan',
  'common.cancel': 'Batal',
  'common.today': 'Hari Ini',
  'common.add': 'Tambah',
};

const JA: Partial<Record<TranslationKey, string>> = {
  'app.tagline': '毎日の暮らしのための小さな手帳',
  'nav.dashboard': 'ホーム',
  'nav.daily': 'デイリープランナー',
  'nav.calendar': 'カレンダー',
  'nav.goals': '目標',
  'nav.habits': '習慣トラッカー',
  'nav.meals': '食事プラン',
  'nav.groceries': 'お買い物リスト',
  'nav.budget': '家計簿',
  'nav.notes': 'ノート',
  'nav.reminders': 'リマインダー',
  'nav.settings': '設定',
  'nav.more': 'その他',
  'nav.signOut': 'ログアウト',
  'topbar.theme': 'テーマ',
  'topbar.export': '書き出し',
  'topbar.synced': '同期済み',
  'topbar.offline': 'オフライン',
  'greeting.morning': 'おはようございます',
  'greeting.afternoon': 'こんにちは',
  'greeting.evening': 'こんばんは',
  'dashboard.personalize': 'ホームをカスタマイズ',
  'dashboard.schedule': '今日の予定',
  'dashboard.priorities': '今日の優先事項',
  'dashboard.habits': '習慣の進捗',
  'dashboard.goals': '目標の進捗',
  'dashboard.reminders': 'リマインダー',
  'dashboard.meals': '今日の献立',
  'dashboard.groceries': 'お買い物リスト',
  'dashboard.budget': '家計サマリー',
  'dashboard.quote': '今日のひとこと',
  'settings.title': '設定',
  'settings.language': '手帳の言語',
  'settings.country': '国',
  'settings.region': '都道府県・地域',
  'settings.saved': '保存しました',
  'common.today': '今日',
};

const MS: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': 'Laman Utama',
  'nav.daily': 'Perancang Harian',
  'nav.calendar': 'Kalendar',
  'nav.goals': 'Matlamat',
  'nav.habits': 'Penjejak Tabiat',
  'nav.meals': 'Pelan Makanan',
  'nav.groceries': 'Senarai Beli-belah',
  'nav.budget': 'Penjejak Bajet',
  'nav.notes': 'Nota',
  'nav.reminders': 'Peringatan',
  'nav.settings': 'Tetapan',
  'nav.signOut': 'Log keluar',
  'greeting.morning': 'Selamat pagi',
  'greeting.afternoon': 'Selamat tengah hari',
  'greeting.evening': 'Selamat malam',
  'settings.title': 'Tetapan',
  'settings.language': 'Bahasa Jurnal',
  'settings.saved': 'Disimpan',
};

const ZH: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': '主页概览',
  'nav.daily': '每日计划',
  'nav.calendar': '日历',
  'nav.goals': '目标',
  'nav.habits': '习惯打卡',
  'nav.meals': '膳食计划',
  'nav.groceries': '购物清单',
  'nav.budget': '预算记账',
  'nav.notes': '笔记',
  'nav.reminders': '提醒事项',
  'nav.settings': '设置',
  'nav.signOut': '退出登录',
  'greeting.morning': '早上好',
  'greeting.afternoon': '下午好',
  'greeting.evening': '晚上好',
  'settings.title': '设置',
  'settings.language': '手帐语言',
  'settings.saved': '已保存',
};

const KO: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': '홈 대시보드',
  'nav.daily': '일간 플래너',
  'nav.calendar': '캘린더',
  'nav.goals': '목표',
  'nav.habits': '습관 트래커',
  'nav.meals': '식단 플래너',
  'nav.groceries': '장보기 목록',
  'nav.budget': '가계부',
  'nav.notes': '노트',
  'nav.reminders': '알림',
  'nav.settings': '설정',
  'nav.signOut': '로그아웃',
  'greeting.morning': '좋은 아침이에요',
  'greeting.afternoon': '안녕하세요',
  'greeting.evening': '편안한 밤이에요',
  'settings.title': '설정',
  'settings.language': '다이어리 언어',
  'settings.saved': '저장됨',
};

const FR: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': 'Tableau de bord',
  'nav.daily': 'Planificateur',
  'nav.calendar': 'Calendrier',
  'nav.goals': 'Objectifs',
  'nav.habits': 'Habitudes',
  'nav.meals': 'Repas',
  'nav.groceries': 'Courses',
  'nav.budget': 'Budget',
  'nav.notes': 'Notes',
  'nav.reminders': 'Rappels',
  'nav.settings': 'Paramètres',
  'nav.signOut': 'Déconnexion',
  'greeting.morning': 'Bonjour',
  'greeting.afternoon': 'Bon après-midi',
  'greeting.evening': 'Bonsoir',
  'settings.title': 'Paramètres',
  'settings.language': 'Langue du journal',
  'settings.saved': 'Enregistré',
};

const DE: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': 'Startseite',
  'nav.daily': 'Tagesplaner',
  'nav.calendar': 'Kalender',
  'nav.goals': 'Ziele',
  'nav.habits': 'Gewohnheiten',
  'nav.meals': 'Essensplan',
  'nav.groceries': 'Einkaufsliste',
  'nav.budget': 'Budget',
  'nav.notes': 'Notizen',
  'nav.reminders': 'Erinnerungen',
  'nav.settings': 'Einstellungen',
  'nav.signOut': 'Abmelden',
  'greeting.morning': 'Guten Morgen',
  'greeting.afternoon': 'Guten Tag',
  'greeting.evening': 'Guten Abend',
  'settings.title': 'Einstellungen',
  'settings.language': 'Sprache des Journals',
  'settings.saved': 'Gespeichert',
};

const NL: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': 'Overzicht',
  'nav.daily': 'Dagplanner',
  'nav.calendar': 'Kalender',
  'nav.goals': 'Doelen',
  'nav.habits': 'Gewoonten',
  'nav.meals': 'Maaltijden',
  'nav.groceries': 'Boodschappen',
  'nav.budget': 'Budget',
  'nav.notes': 'Notities',
  'nav.reminders': 'Herinneringen',
  'nav.settings': 'Instellingen',
  'nav.signOut': 'Uitloggen',
  'greeting.morning': 'Goedemorgen',
  'greeting.afternoon': 'Goedemiddag',
  'greeting.evening': 'Goedenavond',
  'settings.title': 'Instellingen',
  'settings.language': 'Taal van het dagboek',
  'settings.saved': 'Opgeslagen',
};

const TH: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': 'หน้าหลัก',
  'nav.daily': 'แผนประจำวัน',
  'nav.calendar': 'ปฏิทิน',
  'nav.goals': 'เป้าหมาย',
  'nav.habits': 'ติดตามนิสัย',
  'nav.meals': 'แผนอาหาร',
  'nav.groceries': 'รายการซื้อของ',
  'nav.budget': 'รายรับรายจ่าย',
  'nav.notes': 'บันทึก',
  'nav.reminders': 'การแจ้งเตือน',
  'nav.settings': 'ตั้งค่า',
  'greeting.morning': 'สวัสดีตอนเช้า',
  'greeting.afternoon': 'สวัสดีตอนบ่าย',
  'greeting.evening': 'สวัสดีตอนเย็น',
  'settings.title': 'ตั้งค่า',
  'settings.language': 'ภาษาสมุดบันทึก',
};

const VI: Partial<Record<TranslationKey, string>> = {
  'nav.dashboard': 'Trang chủ',
  'nav.daily': 'Kế hoạch ngày',
  'nav.calendar': 'Lịch',
  'nav.goals': 'Mục tiêu',
  'nav.habits': 'Thói quen',
  'nav.meals': 'Thực đơn',
  'nav.groceries': 'Mua sắm',
  'nav.budget': 'Ngân sách',
  'nav.notes': 'Ghi chú',
  'nav.reminders': 'Nhắc nhở',
  'nav.settings': 'Cài đặt',
  'greeting.morning': 'Chào buổi sáng',
  'greeting.afternoon': 'Chào buổi chiều',
  'greeting.evening': 'Chào buổi tối',
  'settings.title': 'Cài đặt',
  'settings.language': 'Ngôn ngữ nhật ký',
};

const DICTIONARIES: Record<AppLanguage, Partial<Record<TranslationKey, string>>> = {
  en: EN,
  id: ID,
  ja: JA,
  ms: MS,
  zh: ZH,
  ko: KO,
  fr: FR,
  de: DE,
  nl: NL,
  th: TH,
  vi: VI,
};

export function translate(lang: AppLanguage | undefined, key: TranslationKey): string {
  const active = lang ?? 'en';
  return DICTIONARIES[active]?.[key] ?? EN[key];
}
