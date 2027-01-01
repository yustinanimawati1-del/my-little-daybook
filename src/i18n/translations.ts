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
  | 'nav.chat'
  | 'nav.bookjournal'
  | 'nav.studentnotes'
  | 'nav.kids'
  | 'nav.business'
  | 'nav.contentplanner'
  | 'nav.braindump'
  | 'nav.vision'
  | 'nav.focus'
  | 'nav.travel'
  | 'nav.reading'
  | 'nav.occasions'
  | 'nav.recipes'
  | 'nav.reminders'
  | 'nav.cycle'
  | 'nav.growth'
  | 'growth.subtitle'
  | 'nav.photos'
  | 'nav.stickers'
  | 'nav.collection'
  | 'nav.trash'
  | 'nav.settings'
  | 'nav.admin'
  | 'nav.more'
  | 'nav.morePages'
  | 'nav.signOut'
  | 'nav.writeToday'
  | 'topbar.theme'
  | 'topbar.stationeryTheme'
  | 'topbar.export'
  | 'topbar.stickers'
  | 'topbar.saved'
  | 'topbar.saving'
  | 'topbar.synced'
  | 'topbar.offline'
  | 'topbar.syncing'
  | 'topbar.syncFailed'
  | 'greeting.morning'
  | 'greeting.afternoon'
  | 'greeting.evening'
  | 'dashboard.personalize'
  | 'dashboard.createWidget'
  | 'dashboard.widgetMode'
  | 'dashboard.schedule'
  | 'dashboard.scheduleSub'
  | 'dashboard.priorities'
  | 'dashboard.calendarSub'
  | 'dashboard.startsOn'
  | 'dashboard.monday'
  | 'dashboard.sunday'
  | 'dashboard.habits'
  | 'dashboard.habitsSub'
  | 'dashboard.goals'
  | 'dashboard.goalsSub'
  | 'dashboard.reminders'
  | 'dashboard.remindersSub'
  | 'dashboard.meals'
  | 'dashboard.mealsSub'
  | 'dashboard.groceries'
  | 'dashboard.budget'
  | 'dashboard.income'
  | 'dashboard.spent'
  | 'dashboard.savedLabel'
  | 'dashboard.quote'
  | 'dashboard.addPriorityPlaceholder'
  | 'dashboard.open'
  | 'dashboard.planner'
  | 'dashboard.fullView'
  | 'dashboard.allHabits'
  | 'dashboard.manage'
  | 'dashboard.menu'
  | 'dashboard.list'
  | 'dashboard.details'
  | 'dashboard.doneOf'
  | 'dashboard.streak'
  | 'dashboard.left'
  | 'dashboard.budgetUsed'
  | 'dashboard.customizeTitle'
  | 'dashboard.customizeSub'
  | 'dashboard.cardDensity'
  | 'dashboard.cozy'
  | 'dashboard.compact'
  | 'dashboard.doodles'
  | 'dashboard.doodlesShown'
  | 'dashboard.doodlesHidden'
  | 'dashboard.widgets'
  | 'dashboard.resetOrder'
  | 'dashboard.done'
  | 'settings.title'
  | 'settings.subtitle'
  | 'settings.appearance'
  | 'settings.fontPairing'
  | 'settings.fontSize'
  | 'settings.small'
  | 'settings.medium'
  | 'settings.large'
  | 'settings.doodleDecor'
  | 'settings.visible'
  | 'settings.hidden'
  | 'settings.profileRegion'
  | 'settings.language'
  | 'settings.languageHint'
  | 'settings.country'
  | 'settings.region'
  | 'settings.displayName'
  | 'settings.firstDayAndDate'
  | 'settings.notifications'
  | 'settings.inAppReminders'
  | 'settings.enabled'
  | 'settings.paused'
  | 'settings.defaultSnooze'
  | 'settings.dataSync'
  | 'settings.syncNow'
  | 'settings.exportBackup'
  | 'settings.exportBackupSub'
  | 'settings.exportJson'
  | 'settings.restoreJson'
  | 'settings.chooseFile'
  | 'settings.account'
  | 'settings.signedInAs'
  | 'settings.widgetSectionTitle'
  | 'settings.widgetSectionSub'
  | 'settings.openWidgetView'
  | 'settings.saved'
  | 'daily.title'
  | 'daily.scheduleTitle'
  | 'daily.scheduleSub'
  | 'daily.addBlock'
  | 'daily.tasksTitle'
  | 'daily.addTask'
  | 'daily.highlights'
  | 'daily.gratitude'
  | 'daily.notes'
  | 'daily.reflection'
  | 'calendar.title'
  | 'calendar.newEvent'
  | 'calendar.month'
  | 'calendar.week'
  | 'calendar.day'
  | 'calendar.year'
  | 'calendar.holidays'
  | 'goals.title'
  | 'goals.subtitle'
  | 'goals.newGoal'
  | 'habits.title'
  | 'habits.subtitle'
  | 'habits.newHabit'
  | 'meals.title'
  | 'meals.addMeal'
  | 'meals.thisWeek'
  | 'meals.sendWeek'
  | 'groceries.title'
  | 'groceries.subtitle'
  | 'groceries.addItem'
  | 'groceries.needToBuy'
  | 'groceries.wantToBuy'
  | 'budget.title'
  | 'budget.addTx'
  | 'budget.expenses'
  | 'budget.unallocated'
  | 'notes.title'
  | 'notes.subtitle'
  | 'notes.newNote'
  | 'notes.searchPlaceholder'
  | 'reminders.title'
  | 'reminders.subtitle'
  | 'reminders.newReminder'
  | 'photos.title'
  | 'photos.subtitle'
  | 'photos.upload'
  | 'photos.takePhoto'
  | 'stickers.title'
  | 'stickers.subtitle'
  | 'collection.title'
  | 'trash.title'
  | 'trash.subtitle'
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
  'nav.chat': 'Chat Planner',
  'nav.bookjournal': 'Book Journal',
  'nav.studentnotes': 'Student Notes',
  'nav.kids': 'Kids',
  'nav.business': 'Business',
  'nav.contentplanner': 'Content Planner',
  'nav.braindump': 'Brain Dump',
  'nav.vision': 'Vision Board',
  'nav.focus': 'Focus Timer',
  'nav.travel': 'Travel',
  'nav.reading': 'Reading List',
  'nav.occasions': 'Occasions',
  'nav.recipes': 'Recipes',
  'nav.reminders': 'Reminders',
  'nav.cycle': 'Cycle Tracker',
  'nav.growth': 'Growth Garden',
  'growth.subtitle': 'Your cozy virtual garden that grows alongside your everyday journey.',
  'nav.photos': 'Photo Journal',
  'nav.stickers': 'Sticker Studio',
  'nav.collection': 'My Collection',
  'nav.trash': 'Trash',
  'nav.settings': 'Settings',
  'nav.admin': 'Admin',
  'nav.more': 'More',
  'nav.morePages': 'More Journal Pages',
  'nav.signOut': 'Sign out',
  'nav.writeToday': 'write a little today',
  'topbar.theme': 'Theme',
  'topbar.stationeryTheme': 'Stationery Theme',
  'topbar.export': 'Export',
  'topbar.stickers': 'Stickers',
  'topbar.saved': 'Saved',
  'topbar.saving': 'Saving...',
  'topbar.synced': 'Synced',
  'topbar.offline': 'Offline',
  'topbar.syncing': 'Syncing...',
  'topbar.syncFailed': 'Sync Failed',
  'greeting.morning': 'Good morning',
  'greeting.afternoon': 'Good afternoon',
  'greeting.evening': 'Good evening',
  'dashboard.personalize': 'Personalize Dashboard',
  'dashboard.createWidget': 'Create Widget',
  'dashboard.widgetMode': 'Widget Mode',
  'dashboard.schedule': 'Today’s Schedule',
  'dashboard.scheduleSub': 'Gentle time blocks',
  'dashboard.priorities': 'Today’s Priorities',
  'dashboard.calendarSub': 'This month at a glance',
  'dashboard.startsOn': 'Starts on',
  'dashboard.monday': 'Monday',
  'dashboard.sunday': 'Sunday',
  'dashboard.habits': 'Habit Progress',
  'dashboard.habitsSub': 'Gentle daily streaks',
  'dashboard.goals': 'Goal Progress',
  'dashboard.goalsSub': 'Short, medium & long-term',
  'dashboard.reminders': 'Upcoming Reminders',
  'dashboard.remindersSub': 'Gentle nudges',
  'dashboard.meals': 'Today’s Meal Plan',
  'dashboard.mealsSub': 'Warm home meals',
  'dashboard.groceries': 'Grocery List',
  'dashboard.budget': 'Budget Summary',
  'dashboard.income': 'Income',
  'dashboard.spent': 'Spent',
  'dashboard.savedLabel': 'Saved',
  'dashboard.quote': 'Daily Inspiration',
  'dashboard.addPriorityPlaceholder': 'Add a priority...',
  'dashboard.open': 'Open',
  'dashboard.planner': 'Planner',
  'dashboard.fullView': 'Full view',
  'dashboard.allHabits': 'All habits',
  'dashboard.manage': 'Manage',
  'dashboard.menu': 'Menu',
  'dashboard.list': 'List',
  'dashboard.details': 'Details',
  'dashboard.doneOf': 'done',
  'dashboard.streak': 'streak',
  'dashboard.left': 'left',
  'dashboard.budgetUsed': 'of monthly budget used',
  'dashboard.customizeTitle': 'Personalize Dashboard',
  'dashboard.customizeSub': 'Show, hide, reorder cards, or adjust journal density.',
  'dashboard.cardDensity': 'Card Density',
  'dashboard.cozy': 'Cozy',
  'dashboard.compact': 'Compact',
  'dashboard.doodles': 'Hand-drawn Doodles',
  'dashboard.doodlesShown': 'Doodles Shown',
  'dashboard.doodlesHidden': 'Doodles Hidden',
  'dashboard.widgets': 'Dashboard Widgets',
  'dashboard.resetOrder': 'Reset order',
  'dashboard.done': 'Done',
  'settings.title': 'Settings',
  'settings.subtitle': 'Customize your stationery theme, fonts, profile, language, and calendar preferences.',
  'settings.appearance': 'Appearance & Themes',
  'settings.fontPairing': 'Font Pairing',
  'settings.fontSize': 'Font Size',
  'settings.small': 'Small',
  'settings.medium': 'Medium',
  'settings.large': 'Large',
  'settings.doodleDecor': 'Doodle Decorations',
  'settings.visible': 'Visible',
  'settings.hidden': 'Hidden',
  'settings.profileRegion': 'Profile, Country & Language',
  'settings.language': 'Journal Language',
  'settings.languageHint': 'Automatically updates when you change your country, or choose manually.',
  'settings.country': 'Country',
  'settings.region': 'Region / State',
  'settings.displayName': 'Display Name',
  'settings.firstDayAndDate': 'First Day of Week & Date Format',
  'settings.notifications': 'Notifications & Reminders',
  'settings.inAppReminders': 'In-App & Browser Reminders',
  'settings.enabled': 'Enabled',
  'settings.paused': 'Paused',
  'settings.defaultSnooze': 'Default Snooze Duration',
  'settings.dataSync': 'Data & Cloud Sync',
  'settings.syncNow': 'Sync Now',
  'settings.exportBackup': 'Save & Restore Data Copy',
  'settings.exportBackupSub': 'Save a personal copy of your journal to your device or restore it anytime.',
  'settings.exportJson': 'Save Data Copy',
  'settings.restoreJson': 'Restore from Data Copy',
  'settings.chooseFile': 'Choose Backup File',
  'settings.account': 'Account',
  'settings.signedInAs': 'Signed in as',
  'settings.widgetSectionTitle': 'Home Screen & Widgets',
  'settings.widgetSectionSub': 'Open compact Widget Mode or install as an app shortcut on Android & Desktop.',
  'settings.openWidgetView': 'Open Widget Mode',
  'settings.saved': 'Saved',
  'daily.title': 'Daily Planner',
  'daily.scheduleTitle': 'Daily Schedule & Time Blocks',
  'daily.scheduleSub': 'Plan gentle blocks of time',
  'daily.addBlock': 'Add Block',
  'daily.tasksTitle': 'To-Do List & Priorities',
  'daily.addTask': 'Add Task',
  'daily.highlights': 'Daily Highlights',
  'daily.gratitude': 'Gratitude Journal',
  'daily.notes': 'Daily Notes',
  'daily.reflection': 'Daily Reflection',
  'calendar.title': 'Calendar',
  'calendar.newEvent': 'New Event',
  'calendar.month': 'Month',
  'calendar.week': 'Week',
  'calendar.day': 'Day',
  'calendar.year': 'Year',
  'calendar.holidays': 'Holidays',
  'goals.title': 'Goals & Dreams',
  'goals.subtitle': 'Short-term, medium-term, and long-term milestones',
  'goals.newGoal': 'New Goal',
  'habits.title': 'Habit Tracker',
  'habits.subtitle': 'Gentle routines, one small step at a time',
  'habits.newHabit': 'New Habit',
  'meals.title': 'Weekly Meal Planner',
  'meals.addMeal': 'Add Meal',
  'meals.thisWeek': 'This Week',
  'meals.sendWeek': 'Send Week to Groceries',
  'groceries.title': 'Grocery List',
  'groceries.subtitle': 'Organize essentials & little treats',
  'groceries.addItem': 'Add Item',
  'groceries.needToBuy': 'Need to Buy',
  'groceries.wantToBuy': 'Want to Buy',
  'budget.title': 'Budget Tracker',
  'budget.addTx': 'Add Transaction',
  'budget.expenses': 'Expenses',
  'budget.unallocated': 'Unallocated',
  'notes.title': 'Notes',
  'notes.subtitle': 'Quick thoughts, recipes, ideas & journal snippets',
  'notes.newNote': 'New Note',
  'notes.searchPlaceholder': 'Search notes...',
  'reminders.title': 'Reminders & Notifications',
  'reminders.subtitle': 'Gentle nudges connected to all your planner sections',
  'reminders.newReminder': 'New Reminder',
  'photos.title': 'Photo Journal',
  'photos.subtitle': 'Collect memories, customize 11 aesthetic frames, and reuse across pages',
  'photos.upload': 'Upload Photos',
  'photos.takePhoto': 'Take Photo',
  'stickers.title': 'Sticker Studio & Library',
  'stickers.subtitle': 'Turn photos into custom cutout stickers or browse 27 built-in categories',
  'collection.title': 'My Collection',
  'trash.title': 'Recently Deleted (Trash)',
  'trash.subtitle': 'Restore accidentally deleted photos, custom stickers, notes, goals, or tasks',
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
  'nav.chat': 'Chat Planner',
  'nav.bookjournal': 'Jurnal Buku',
  'nav.studentnotes': 'Catatan Belajar',
  'nav.kids': 'Anak',
  'nav.business': 'Bisnis',
  'nav.contentplanner': 'Content Planner',
  'nav.braindump': 'Brain Dump',
  'nav.vision': 'Vision Board',
  'nav.focus': 'Fokus',
  'nav.travel': 'Travel',
  'nav.reading': 'Bacaan',
  'nav.occasions': 'Momen Spesial',
  'nav.recipes': 'Resep',
  'nav.reminders': 'Pengingat',
  'nav.cycle': 'Pelacak Siklus',
  'nav.growth': 'Taman Tumbuh',
  'growth.subtitle': 'Taman virtual hangat yang tumbuh seiring perjalananmu setiap hari.',
  'nav.photos': 'Jurnal Foto',
  'nav.stickers': 'Studio Stiker',
  'nav.collection': 'Koleksi Saya',
  'nav.trash': 'Sampah',
  'nav.settings': 'Pengaturan',
  'nav.admin': 'Admin',
  'nav.more': 'Lainnya',
  'nav.morePages': 'Halaman Lainnya',
  'nav.signOut': 'Keluar',
  'nav.writeToday': 'tulis sedikit hari ini',
  'topbar.theme': 'Tema',
  'topbar.stationeryTheme': 'Tema Alat Tulis',
  'topbar.export': 'Ekspor',
  'topbar.stickers': 'Stiker',
  'topbar.saved': 'Tersimpan',
  'topbar.saving': 'Menyimpan...',
  'topbar.synced': 'Tersinkron',
  'topbar.offline': 'Offline',
  'topbar.syncing': 'Menyinkronkan...',
  'topbar.syncFailed': 'Gagal Sinkron',
  'greeting.morning': 'Selamat pagi',
  'greeting.afternoon': 'Selamat siang',
  'greeting.evening': 'Selamat malam',
  'dashboard.personalize': 'Atur Beranda',
  'dashboard.createWidget': 'Buat Widget',
  'dashboard.widgetMode': 'Mode Widget',
  'dashboard.schedule': 'Jadwal Hari Ini',
  'dashboard.scheduleSub': 'Blok waktu yang tenang',
  'dashboard.priorities': 'Prioritas Hari Ini',
  'dashboard.calendarSub': 'Sekilas bulan ini',
  'dashboard.startsOn': 'Mulai hari',
  'dashboard.monday': 'Senin',
  'dashboard.sunday': 'Minggu',
  'dashboard.habits': 'Progres Kebiasaan',
  'dashboard.habitsSub': 'Rutinitas harian ringan',
  'dashboard.goals': 'Progres Target',
  'dashboard.goalsSub': 'Jangka pendek, menengah & panjang',
  'dashboard.reminders': 'Pengingat Mendatang',
  'dashboard.remindersSub': 'Pengingat lembut',
  'dashboard.meals': 'Menu Hari Ini',
  'dashboard.mealsSub': 'Masakan hangat hari ini',
  'dashboard.groceries': 'Daftar Belanja',
  'dashboard.budget': 'Ringkasan Anggaran',
  'dashboard.income': 'Pemasukan',
  'dashboard.spent': 'Pengeluaran',
  'dashboard.savedLabel': 'Tabungan',
  'dashboard.quote': 'Inspirasi Hari Ini',
  'dashboard.addPriorityPlaceholder': 'Tambah prioritas baru...',
  'dashboard.open': 'Buka',
  'dashboard.planner': 'Rencana',
  'dashboard.fullView': 'Lihat penuh',
  'dashboard.allHabits': 'Semua kebiasaan',
  'dashboard.manage': 'Kelola',
  'dashboard.menu': 'Menu',
  'dashboard.list': 'Daftar',
  'dashboard.details': 'Rincian',
  'dashboard.doneOf': 'selesai',
  'dashboard.streak': 'hari beruntun',
  'dashboard.left': 'tersisa',
  'dashboard.budgetUsed': 'anggaran bulanan terpakai',
  'dashboard.customizeTitle': 'Atur Beranda',
  'dashboard.customizeSub': 'Tampilkan, sembunyikan, urutkan kartu, atau ubah kepadatan jurnal.',
  'dashboard.cardDensity': 'Kepadatan Kartu',
  'dashboard.cozy': 'Lega',
  'dashboard.compact': 'Ringkas',
  'dashboard.doodles': 'Ilustrasi Doodle',
  'dashboard.doodlesShown': 'Doodle Ditampilkan',
  'dashboard.doodlesHidden': 'Doodle Disembunyikan',
  'dashboard.widgets': 'Widget Beranda',
  'dashboard.resetOrder': 'Reset urutan',
  'dashboard.done': 'Selesai',
  'settings.title': 'Pengaturan',
  'settings.subtitle': 'Sesuaikan tema alat tulis, font, profil, bahasa, dan preferensi kalender Anda.',
  'settings.appearance': 'Tampilan & Tema',
  'settings.fontPairing': 'Pasangan Font',
  'settings.fontSize': 'Ukuran Huruf',
  'settings.small': 'Kecil',
  'settings.medium': 'Sedang',
  'settings.large': 'Besar',
  'settings.doodleDecor': 'Hiasan Doodle',
  'settings.visible': 'Tampil',
  'settings.hidden': 'Tersembunyi',
  'settings.profileRegion': 'Profil, Negara & Bahasa',
  'settings.language': 'Bahasa Jurnal',
  'settings.languageHint': 'Otomatis berubah mengikuti negara asal, atau pilih sendiri.',
  'settings.country': 'Negara',
  'settings.region': 'Provinsi / Wilayah',
  'settings.displayName': 'Nama Panggilan',
  'settings.firstDayAndDate': 'Hari Pertama & Format Tanggal',
  'settings.notifications': 'Notifikasi & Pengingat',
  'settings.inAppReminders': 'Pengingat Aplikasi & Browser',
  'settings.enabled': 'Aktif',
  'settings.paused': 'Dijeda',
  'settings.defaultSnooze': 'Durasi Tunda Default',
  'settings.dataSync': 'Data & Sinkronisasi Cloud',
  'settings.syncNow': 'Sinkronkan Sekarang',
  'settings.exportBackup': 'Simpan & Pulihkan Salinan Data',
  'settings.exportBackupSub': 'Simpan salinan data jurnal ke perangkat Anda atau pulihkan kapan saja.',
  'settings.exportJson': 'Simpan Salinan Data',
  'settings.restoreJson': 'Pulihkan dari Salinan Data',
  'settings.chooseFile': 'Pilih File Salinan',
  'settings.account': 'Akun',
  'settings.signedInAs': 'Masuk sebagai',
  'settings.widgetSectionTitle': 'Layar Utama & Widget',
  'settings.widgetSectionSub': 'Buka Mode Widget ringkas atau pasang pintasan di Layar Utama Android & Desktop.',
  'settings.openWidgetView': 'Buka Mode Widget',
  'settings.saved': 'Tersimpan',
  'daily.title': 'Rencana Harian',
  'daily.scheduleTitle': 'Jadwal & Blok Waktu Harian',
  'daily.scheduleSub': 'Atur blok waktu harian dengan tenang',
  'daily.addBlock': 'Tambah Blok',
  'daily.tasksTitle': 'Daftar Tugas & Prioritas',
  'daily.addTask': 'Tambah Tugas',
  'daily.highlights': 'Momen Terbaik Hari Ini',
  'daily.gratitude': 'Jurnal Rasa Syukur',
  'daily.notes': 'Catatan Harian',
  'daily.reflection': 'Refleksi Harian',
  'calendar.title': 'Kalender',
  'calendar.newEvent': 'Acara Baru',
  'calendar.month': 'Bulan',
  'calendar.week': 'Minggu',
  'calendar.day': 'Hari',
  'calendar.year': 'Tahun',
  'calendar.holidays': 'Hari Libur',
  'goals.title': 'Target & Impian',
  'goals.subtitle': 'Target jangka pendek, menengah, dan panjang',
  'goals.newGoal': 'Target Baru',
  'habits.title': 'Pelacak Kebiasaan',
  'habits.subtitle': 'Rutinitas lembut, selangkah demi selangkah',
  'habits.newHabit': 'Kebiasaan Baru',
  'meals.title': 'Rencana Makan Mingguan',
  'meals.addMeal': 'Tambah Menu',
  'meals.thisWeek': 'Minggu Ini',
  'meals.sendWeek': 'Kirim ke Daftar Belanja',
  'groceries.title': 'Daftar Belanja',
  'groceries.subtitle': 'Atur kebutuhan pokok & camilan favorit',
  'groceries.addItem': 'Tambah Barang',
  'groceries.needToBuy': 'Perlu Dibeli',
  'groceries.wantToBuy': 'Ingin Dibeli',
  'budget.title': 'Catatan Keuangan',
  'budget.addTx': 'Tambah Transaksi',
  'budget.expenses': 'Pengeluaran',
  'budget.unallocated': 'Sisa Dana',
  'notes.title': 'Catatan',
  'notes.subtitle': 'Catatan cepat, resep, ide & jurnal singkat',
  'notes.newNote': 'Catatan Baru',
  'notes.searchPlaceholder': 'Cari catatan...',
  'reminders.title': 'Pengingat & Notifikasi',
  'reminders.subtitle': 'Pengingat lembut yang terhubung ke seluruh bagian jurnal',
  'reminders.newReminder': 'Pengingat Baru',
  'photos.title': 'Jurnal Foto',
  'photos.subtitle': 'Simpan kenangan, pilih 11 bingkai estetik, dan pakai di halaman mana saja',
  'photos.upload': 'Unggah Foto',
  'photos.takePhoto': 'Ambil Foto',
  'stickers.title': 'Studio & Koleksi Stiker',
  'stickers.subtitle': 'Ubah foto jadi stiker kustom atau pilih dari 27 kategori bawaan',
  'collection.title': 'Koleksi Saya',
  'trash.title': 'Baru Dihapus (Sampah)',
  'trash.subtitle': 'Pulihkan foto, stiker kustom, catatan, target, atau tugas yang terhapus',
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
  'nav.photos': 'フォトジャーナル',
  'nav.stickers': 'ステッカー工房',
  'nav.collection': 'マイコレクション',
  'nav.trash': 'ゴミ箱',
  'nav.settings': '設定',
  'nav.more': 'その他',
  'nav.morePages': 'その他のページ',
  'nav.signOut': 'ログアウト',
  'topbar.theme': 'テーマ',
  'topbar.export': '書き出し',
  'topbar.stickers': 'ステッカー',
  'topbar.saved': '保存済み',
  'topbar.synced': '同期済み',
  'topbar.offline': 'オフライン',
  'greeting.morning': 'おはようございます',
  'greeting.afternoon': 'こんにちは',
  'greeting.evening': 'こんばんは',
  'dashboard.personalize': 'ホームを編集',
  'dashboard.createWidget': 'ウィジェット作成',
  'dashboard.widgetMode': 'ウィジェット表示',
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
  'settings.appearance': '外観とテーマ',
  'settings.profileRegion': 'プロフィール・国・言語',
  'settings.language': '手帳の言語',
  'settings.country': '国',
  'settings.region': '都道府県・地域',
  'settings.saved': '保存しました',
  'common.today': '今日',
  'common.save': '保存',
  'common.cancel': 'キャンセル',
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
  'nav.photos': 'Jurnal Foto',
  'nav.stickers': 'Studio Pelekat',
  'nav.collection': 'Koleksi Saya',
  'nav.trash': 'Sampah',
  'nav.settings': 'Tetapan',
  'nav.signOut': 'Log keluar',
  'greeting.morning': 'Selamat pagi',
  'greeting.afternoon': 'Selamat tengah hari',
  'greeting.evening': 'Selamat malam',
  'dashboard.personalize': 'Ubahsuai Papan Pemuka',
  'dashboard.createWidget': 'Cipta Widget',
  'dashboard.schedule': 'Jadual Hari Ini',
  'dashboard.priorities': 'Keutamaan Hari Ini',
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
  'nav.photos': '照片手帐',
  'nav.stickers': '贴纸工坊',
  'nav.collection': '我的收藏',
  'nav.trash': '回收站',
  'nav.settings': '设置',
  'nav.signOut': '退出登录',
  'greeting.morning': '早上好',
  'greeting.afternoon': '下午好',
  'greeting.evening': '晚上好',
  'dashboard.createWidget': '创建小组件',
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
  'nav.photos': '포토 저널',
  'nav.stickers': '스티커 스튜디오',
  'nav.collection': '내 컬렉션',
  'nav.trash': '휴지통',
  'nav.settings': '설정',
  'nav.signOut': '로그아웃',
  'greeting.morning': '좋은 아침이에요',
  'greeting.afternoon': '안녕하세요',
  'greeting.evening': '편안한 밤이에요',
  'dashboard.createWidget': '위젯 만들기',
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
  'nav.photos': 'Journal Photo',
  'nav.stickers': 'Studio Stickers',
  'nav.collection': 'Ma Collection',
  'nav.trash': 'Corbeille',
  'nav.settings': 'Paramètres',
  'nav.signOut': 'Déconnexion',
  'greeting.morning': 'Bonjour',
  'greeting.afternoon': 'Bon après-midi',
  'greeting.evening': 'Bonsoir',
  'dashboard.createWidget': 'Créer un widget',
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
  'nav.photos': 'Fotojournal',
  'nav.stickers': 'Sticker-Studio',
  'nav.collection': 'Meine Sammlung',
  'nav.trash': 'Papierkorb',
  'nav.settings': 'Einstellungen',
  'nav.signOut': 'Abmelden',
  'greeting.morning': 'Guten Morgen',
  'greeting.afternoon': 'Guten Tag',
  'greeting.evening': 'Guten Abend',
  'dashboard.createWidget': 'Widget erstellen',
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
  'nav.photos': 'Fotodagboek',
  'nav.stickers': 'Stickerstudio',
  'nav.collection': 'Mijn Collectie',
  'nav.trash': 'Prullenbak',
  'nav.settings': 'Instellingen',
  'nav.signOut': 'Uitloggen',
  'greeting.morning': 'Goedemorgen',
  'greeting.afternoon': 'Goedemiddag',
  'greeting.evening': 'Goedenavond',
  'dashboard.createWidget': 'Widget maken',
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
  'nav.photos': 'สมุดภาพ',
  'nav.stickers': 'สตูดิโอสติกเกอร์',
  'nav.collection': 'คอลเลกชันของฉัน',
  'nav.trash': 'ถังขยะ',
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
  'nav.photos': 'Nhật ký ảnh',
  'nav.stickers': 'Studio nhãn dán',
  'nav.collection': 'Bộ sưu tập',
  'nav.trash': 'Thùng rác',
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

export function pickText(
  lang: AppLanguage | undefined,
  en: string,
  id: string,
  extra?: Partial<Record<AppLanguage, string>>,
): string {
  if (!lang || lang === 'en') return en;
  if (lang === 'id') return id;
  if (extra && extra[lang]) return extra[lang]!;
  return en;
}
