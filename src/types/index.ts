export type ThemeId =
  | 'pastel-kawaii'
  | 'sakura-garden'
  | 'matcha-days'
  | 'creamy-cafe'
  | 'minimal-mono'
  | 'burgundy-rose'
  | 'cloud-blue';

export type FontPairingId =
  | 'caveat-nunito'
  | 'patrick-quicksand'
  | 'kalam-dmsans'
  | 'cormorant-plusjakarta'
  | 'playfair-poppins';

export type FontSize = 'small' | 'medium' | 'large';

export type CardDensity = 'cozy' | 'compact';

export type AvatarId =
  | 'bear'
  | 'rabbit'
  | 'cat'
  | 'chick'
  | 'strawberry'
  | 'teacup'
  | 'chibi-sakura'
  | 'chibi-matcha'
  | 'chibi-bakery'
  | 'chibi-star';

export type FirstDayOfWeek = 'sunday' | 'monday';

export type DateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export type AppLanguage =
  | 'en'
  | 'id'
  | 'ja'
  | 'ms'
  | 'zh'
  | 'ko'
  | 'th'
  | 'vi'
  | 'fr'
  | 'de'
  | 'nl';

export type NavSection =
  | 'dashboard'
  | 'daily'
  | 'calendar'
  | 'goals'
  | 'habits'
  | 'meals'
  | 'groceries'
  | 'budget'
  | 'notes'
  | 'chat'
  | 'bookjournal'
  | 'studentnotes'
  | 'kids'
  | 'business'
  | 'contentplanner'
  | 'braindump'
  | 'vision'
  | 'focus'
  | 'travel'
  | 'reading'
  | 'occasions'
  | 'recipes'
  | 'reminders'
  | 'cycle'
  | 'growth'
  | 'trash'
  | 'settings'
  | 'admin';

export type UserRole = 'user' | 'admin';
export type PremiumStatus = 'free' | 'active' | 'expired' | 'revoked';
export type PremiumPlan = 'free' | 'lifetime' | 'timed';

export interface PremiumEntitlement {
  role: UserRole;
  premiumStatus: PremiumStatus;
  premiumPlan: PremiumPlan;
  premiumExpiresAt: string | null;
  activatedAt: string | null;
  source: 'supabase' | 'offline_cache' | 'demo' | 'unconfigured';
}

export interface ActivationCodeRecord {
  id: string;
  code: string;
  duration_type: 'lifetime' | 'timed';
  duration_days: number | null;
  status: 'available' | 'redeemed' | 'revoked';
  batch_label: string | null;
  notes: string | null;
  redeemed_by: string | null;
  redeemed_by_email: string | null;
  redeemed_at: string | null;
  expires_at: string | null;
  created_at: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  premium_status: PremiumStatus;
  premium_plan: PremiumPlan;
  premium_expires_at: string | null;
  activated_at: string | null;
  created_at: string;
}

export type DashboardWidgetId =
  | 'calendar'
  | 'schedule'
  | 'priorities'
  | 'habits'
  | 'goals'
  | 'reminders'
  | 'meals'
  | 'groceries'
  | 'budget'
  | 'quote';

export interface DashboardPreferences {
  widgetOrder: DashboardWidgetId[];
  hiddenWidgets: DashboardWidgetId[];
}

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  avatar: AvatarId;
  avatarPhotoDataUrl?: string;
  country: string;
  region: string;
  city?: string;
  timezone: string;
  firstDayOfWeek: FirstDayOfWeek;
  dateFormat: DateFormat;
  currency: string;
  language?: AppLanguage;
  theme: ThemeId;
  darkMode?: boolean;
  fontPairing: FontPairingId;
  fontSize: FontSize;
  cardDensity: CardDensity;
  showDoodles: boolean;
  notificationsEnabled?: boolean;
  defaultSnoozeMinutes?: number;
  onboardingCompleted: boolean;
  dashboardPreferences: DashboardPreferences;
  createdAt: string;
  updatedAt: string;
}

export type SyncStatus = 'synced' | 'offline' | 'syncing' | 'sync_failed';

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface ScheduleBlock {
  id: string;
  time: string;
  title: string;
  category: string;
  color: string;
  completed: boolean;
}

export interface PriorityTask {
  id: string;
  title: string;
  priority: PriorityLevel;
  completed: boolean;
  category: string;
}

export interface HabitPreview {
  id: string;
  title: string;
  streak: number;
  completedToday: boolean;
  frequency: 'daily' | 'weekly' | 'monthly';
  color: string;
}

export interface GoalPreview {
  id: string;
  title: string;
  term: 'short' | 'medium' | 'long';
  progress: number;
  targetDate: string;
}

export interface ReminderPreview {
  id: string;
  title: string;
  dateTime: string;
  source: string;
  completed: boolean;
}

export interface MealPreview {
  id: string;
  category: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';
  name: string;
  portions: number;
}

export interface GroceryPreview {
  id: string;
  name: string;
  category: 'need' | 'want';
  quantity: string;
  estimatedPrice: number;
  purchased: boolean;
}

export interface BudgetPreview {
  monthlyBudget: number;
  income: number;
  expenses: number;
  savings: number;
}

export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface DailyTimeBlock {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  title: string;
  category: string;
  color: string;
  completed: boolean;
}

export interface DailyTask {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  priority: PriorityLevel;
  completed: boolean;
  category: string;
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  reminderTime?: string;
  notes?: string;
}

export interface DailyJournalEntry {
  date: string; // YYYY-MM-DD
  notes: string;
  highlights: string;
  gratitude: string;
  reflection: string;
}

export type CalendarEventCategory = 'personal' | 'appointment' | 'birthday' | 'holiday';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime?: string;
  endTime?: string;
  allDay: boolean;
  category: CalendarEventCategory;
  color: string;
  recurrence: RecurrenceRule;
  reminderMinutes?: number;
  notes?: string;
}

export interface CalendarDayExtra {
  icon?: string;
  photoDataUrl?: string;
}

export type GoalTerm = 'short' | 'medium' | 'long';
export type GoalStatus = 'not_started' | 'in_progress' | 'completed' | 'paused';

export interface GoalSubItem {
  id: string;
  title: string;
  completed: boolean;
}

export interface GoalItem {
  id: string;
  title: string;
  description: string;
  term: GoalTerm;
  startDate: string;
  targetDate: string;
  milestones: GoalSubItem[];
  actionSteps: GoalSubItem[];
  progress: number;
  status: GoalStatus;
  notes: string;
}

export type HabitFrequency = 'daily' | 'weekly' | 'monthly' | 'custom';

export interface HabitItem {
  id: string;
  title: string;
  frequency: HabitFrequency;
  customDays: number[]; // 0=Sun .. 6=Sat
  color: string;
  notes: string;
  completedDates: string[]; // YYYY-MM-DD[]
}

export type MealCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks';

export interface MealIngredient {
  id: string;
  name: string;
  quantity: string;
  unit: string;
}

export interface MealPlanItem {
  id: string;
  date: string; // YYYY-MM-DD
  category: MealCategory;
  name: string;
  ingredients: MealIngredient[];
  portions: number;
  prepNotes: string;
  estimatedCost: number;
  imageUrl?: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: 'need' | 'want';
  quantity: string;
  unit: string;
  estimatedPrice: number;
  purchased: boolean;
  notes: string;
}

export type TransactionType = 'income' | 'expense' | 'savings';

export interface BudgetTransaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  category: string;
  title: string;
  amount: number;
  notes?: string;
}

export interface FinancialGoal {
  id: string;
  title: string;
  targetAmount: number;
  savedAmount: number;
  targetDate?: string;
}

export type NoteCategory =
  | 'Quick Notes'
  | 'Personal'
  | 'Ideas'
  | 'Meetings'
  | 'Shopping'
  | 'Journal';

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  category: NoteCategory;
  pinned: boolean;
  date: string; // YYYY-MM-DD
  updatedAt: string;
}

export type ReminderSourceSection =
  | 'Daily Planner'
  | 'Calendar'
  | 'Goals'
  | 'Habits'
  | 'Meal Planner'
  | 'Grocery List'
  | 'Budget Tracker';

export type ReminderRepeat = 'none' | 'daily' | 'weekly' | 'monthly' | 'custom';

export interface ReminderItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  source: ReminderSourceSection;
  repeat: ReminderRepeat;
  customIntervalDays?: number;
  completed: boolean;
  completedAt?: string;
  snoozedUntil?: string; // ISO timestamp
  lastTriggeredAt?: string; // ISO timestamp
  notes?: string;
}

export type CustomWidgetKind = 'note' | 'countdown' | 'checklist';

export interface CustomWidgetChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface CustomWidget {
  id: string;
  title: string;
  kind: CustomWidgetKind;
  color: string;
  content?: string;
  targetDate?: string; // YYYY-MM-DD for countdown
  items?: CustomWidgetChecklistItem[];
}

export type CycleFlowLevel = 'none' | 'spotting' | 'light' | 'medium' | 'heavy';

export interface CycleDayLog {
  date: string; // YYYY-MM-DD
  flow: CycleFlowLevel;
  moods: string[];
  symptoms: string[];
  selfCare: string[];
  notes: string;
  updatedAt: string;
}

export interface CycleTrackerData {
  averageCycleLength: number; // default 28
  averagePeriodLength: number; // default 5
  logs: Record<string, CycleDayLog>;
}

export interface BrainDumpItem {
  id: string;
  text: string;
  color: string;
  favorite: boolean;
  movedToDaily: boolean;
  createdAt: string;
}

export type BrainDumpPalette =
  | 'cream'
  | 'blush'
  | 'sage'
  | 'lavender'
  | 'butter'
  | 'sky'
  | 'gingham';

export interface BrainDumpMap {
  id: string;
  title: string;
  palette: BrainDumpPalette;
  cards: BrainDumpItem[];
  createdAt: string;
}

export type VisionCategory = 'career' | 'health' | 'finance' | 'travel' | 'self';

export type VisionCardType =
  | 'photo'
  | 'note'
  | 'words'
  | 'today-list'
  | 'calendar'
  | 'savings'
  | 'countdown'
  | 'affirmation'
  | 'word'
  | 'sticker'
  | 'target';

export interface VisionCard {
  id: string;
  type?: VisionCardType;
  title: string;
  subtitle?: string;
  category: VisionCategory;
  color: string;
  imageDataUrl?: string;
  stickerId?: string;
  targetMode?: 'savings' | 'countdown';
  targetCurrent?: number;
  targetGoal?: number;
  targetCurrency?: string;
  targetDate?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  zIndex?: number;
  createdAt: string;
}

export interface VisionAffirmation {
  id: string;
  text: string;
}

export interface VisionBoardData {
  wordOfTheYear: string;
  yearIntention: string;
  cards: VisionCard[];
  affirmations: VisionAffirmation[];
}

export type TravelStatus = 'dream' | 'planned' | 'completed';

export interface TravelDayPlan {
  id: string;
  dayLabel: string;
  time?: string;
  activity: string;
  location?: string;
}

export interface TravelPackingItem {
  id: string;
  name: string;
  packed: boolean;
}

export interface TravelTicket {
  id: string;
  serviceName: string;
  dateTime: string;
  bookingCode: string;
}

export interface TravelExpense {
  id: string;
  title: string;
  amount: number;
}

export interface TravelTrip {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: TravelStatus;
  estimatedBudget: number;
  coverImageUrl?: string;
  location?: string;
  dayPlans: TravelDayPlan[];
  packingList: TravelPackingItem[];
  tickets?: TravelTicket[];
  expenses: TravelExpense[];
}

export interface TravelWorldPlace {
  id: string;
  name: string;
  status: 'visited' | 'wishlist';
}

export type ReadingStatus = 'want' | 'reading' | 'finished';

export interface ReadingBook {
  id: string;
  title: string;
  author: string;
  status: ReadingStatus;
  rating: number; // 0-5
  notes: string;
  updatedAt: string;
}

export type OccasionCategory = 'birthday' | 'anniversary' | 'holiday' | 'family' | 'other';

export interface OccasionItem {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  category: OccasionCategory;
  notes: string;
}

export type RecipeCategory = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snacks' | 'Drinks';

export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  checked?: boolean;
}

export interface RecipeItem {
  id: string;
  name: string;
  category: RecipeCategory;
  cookTime: string;
  ingredients: RecipeIngredient[];
  steps: string;
  createdAt: string;
}

export type BookPaperStyle = 'grid' | 'lined' | 'blank';
export type BookFontStyle = 'typewriter' | 'handwritten' | 'clean';
export type BookHighlightColor = 'yellow' | 'mint' | 'pink' | 'blue';

export interface BookHighlight {
  id: string;
  text: string;
  color: BookHighlightColor;
}

export interface BookPhotoPosition {
  x: number; // percentage 0..100 across 2-page spread
  y: number; // percentage 0..100 across 2-page spread
  rotation?: number; // degrees
  scale?: number; // 0.7..1.5
}

export interface BookDecorItem {
  id: string;
  kind: 'stamp' | 'sticker';
  itemId: string;
  x: number; // percentage 0..100 across 2-page spread
  y: number; // percentage 0..100 across 2-page spread
  scale?: number;
  rotation?: number;
  tint?: string;
}

export interface BookJournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  prompt: string;
  leftContent: string;
  rightContent: string;
  mood: string;
  paperStyle: BookPaperStyle;
  fontStyle: BookFontStyle;
  highlights: BookHighlight[];
  photoDataUrl?: string;
  photoCaption?: string;
  photoPosition?: BookPhotoPosition;
  decorItems?: BookDecorItem[];
  leftStrokes?: StudentStroke[];
  rightStrokes?: StudentStroke[];
  updatedAt: string;
}

export interface ChatPlannerCard {
  kind: 'event' | 'expense' | 'income' | 'grocery' | 'task' | 'brain' | 'note' | 'recap';
  title: string;
  subtitle?: string;
  badge?: string;
  details?: string[];
}

export interface ChatPlannerMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  card?: ChatPlannerCard;
}

export interface PlannerSnapshot {
  schedule: ScheduleBlock[];
  priorities: PriorityTask[];
  habits: HabitPreview[];
  goals: GoalPreview[];
  reminders: ReminderPreview[];
  meals: MealPreview[];
  groceries: GroceryPreview[];
  budget: BudgetPreview;
  // Phase 2 full stores
  dailyTimeBlocks?: DailyTimeBlock[];
  dailyTasks?: DailyTask[];
  dailyJournals?: Record<string, DailyJournalEntry>;
  calendarEvents?: CalendarEvent[];
  calendarDayExtras?: Record<string, CalendarDayExtra>;
  goalItems?: GoalItem[];
  habitItems?: HabitItem[];
  // Phase 3 full stores
  mealPlanItems?: MealPlanItem[];
  groceryItems?: GroceryItem[];
  budgetTransactions?: BudgetTransaction[];
  financialGoals?: FinancialGoal[];
  notesList?: NoteItem[];
  // Phase 4 full stores
  reminderItems?: ReminderItem[];
  // Custom Dashboard Widgets
  customWidgets?: CustomWidget[];
  // Cycle Tracker
  cycleTracker?: CycleTrackerData;
  // Brain Dump & Vision Board
  brainDumpItems?: BrainDumpItem[];
  brainDumpMaps?: BrainDumpMap[];
  visionBoard?: VisionBoardData;
  // Focus, Travel, Reading, Occasions, Recipes
  focusSessionsCompleted?: number;
  travelTrips?: TravelTrip[];
  travelWorldPlaces?: TravelWorldPlace[];
  readingList?: ReadingBook[];
  occasionsList?: OccasionItem[];
  recipesList?: RecipeItem[];
  // Open-Book Journal
  bookJournalEntries?: BookJournalEntry[];
  // Chat Planner
  chatMessages?: ChatPlannerMessage[];
  // Student Notes (Catatan Belajar)
  studentFolders?: StudentFolder[];
  studentNotes?: StudentNote[];
  studentExams?: StudentExam[];
  studentTimetable?: StudentTimetableEntry[];
  studentHomework?: StudentHomework[];
  studentGrades?: StudentGrade[];
  studentSeeded?: boolean;
  // Kids, Business, Pregnancy & Menu Visibility
  kidsProfiles?: KidProfile[];
  kidsItems?: KidItem[];
  businessProfile?: BusinessProfile;
  businessTransactions?: BusinessTransaction[];
  pregnancyData?: PregnancyData;
  menuVisibility?: MenuVisibilityPrefs;
  // Content Planner (Cozy Creator Studio)
  contentPosts?: ContentPost[];
  // Daily Rituals (Pagi 3 Menit & Reset Malam)
  dailyRituals?: Record<string, DailyRitualLog>;
}

export interface DailyRitualLog {
  morningWater: boolean;
  morningPriority: boolean;
  morningGratitude: boolean;
  morningNote?: string;
  eveningDone: boolean;
  eveningTidy: boolean;
  eveningMoment: boolean;
  eveningNote?: string;
  updatedAt: string;
}

export type StudentPaperStyle = 'blank' | 'lined' | 'grid' | 'dotted' | 'cornell';

export interface StudentFolder {
  id: string;
  name: string;
  icon: string;
  color: string;
  createdAt: string;
}

export interface StudentStrokePoint {
  x: number;
  y: number;
  pressure: number;
}

export interface StudentStroke {
  id: string;
  tool: 'pen' | 'marker';
  color: string;
  width: number;
  alpha: number;
  points: StudentStrokePoint[];
}

export interface StudentWordBox {
  id: string;
  text: string;
  x: number;
  y: number;
  color: string;
  fontSize: 'sm' | 'md' | 'lg';
  width?: number;
}

export interface StudentNotePage {
  id: string;
  title?: string;
  typedContent: string;
  paperStyle: StudentPaperStyle;
  paperColor: string;
  strokes: StudentStroke[];
  words: StudentWordBox[];
}

export interface StudentNote {
  id: string;
  folderId: string;
  title: string;
  pages: StudentNotePage[];
  createdAt: string;
  updatedAt: string;
}

export interface StudentExam {
  id: string;
  title: string;
  subject: string;
  folderId?: string;
  date: string; // YYYY-MM-DD
  time?: string;
}

export interface StudentTimetableEntry {
  id: string;
  day: 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1=Mon..7=Sun
  subject: string;
  startTime: string;
  endTime: string;
  roomOrLink?: string;
  teacherNote?: string;
  color: string;
}

export interface StudentHomework {
  id: string;
  title: string;
  folderId?: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: PriorityLevel;
  completed: boolean;
}

export interface StudentGrade {
  id: string;
  title: string;
  folderId?: string;
  subject: string;
  score: string;
  numericScore?: number;
  maxScore?: number;
  weight?: number;
  date: string;
}

export interface KidProfile {
  id: string;
  name: string;
  avatar: string;
  color: string;
  birthDate: string; // YYYY-MM-DD
  starCount: number;
  rewardGoal: string;
  createdAt: string;
}

export type KidItemType = 'appointment' | 'school' | 'quote' | 'routine';

export interface KidItem {
  id: string;
  kidId: string;
  type: KidItemType;
  title: string;
  date?: string;
  time?: string;
  completed?: boolean;
  notes?: string;
}

export interface BusinessProfile {
  shopName: string;
  monthlyTarget: number;
}

export type BusinessTransactionType = 'sale' | 'expense';

export interface BusinessTransaction {
  id: string;
  type: BusinessTransactionType;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  date: string; // YYYY-MM-DD
  platformOrNote?: string;
}

export interface HospitalBagItem {
  id: string;
  title: string;
  packed: boolean;
}

export interface PregnancyData {
  mode: 'cycle' | 'pregnancy';
  lmpDate?: string;
  dueDate?: string;
  kickLogs: Record<string, number>;
  hospitalBag: HospitalBagItem[];
  doctorNotes: string;
}

export interface MenuVisibilityPrefs {
  studentnotes: boolean;
  kids: boolean;
  business: boolean;
  cycle: boolean;
  travel: boolean;
  visionBrain: boolean;
  bookjournal?: boolean;
  chat?: boolean;
  budget?: boolean;
  groceries?: boolean;
  goals?: boolean;
  mealsRecipes?: boolean;
  focus?: boolean;
  reading?: boolean;
  occasions?: boolean;
  contentplanner?: boolean;
  growth?: boolean;
  reminders?: boolean;
  trash?: boolean;
}

export type ContentPlatform =
  | 'Threads'
  | 'Instagram'
  | 'Facebook'
  | 'TikTok'
  | 'YouTube'
  | 'Pinterest'
  | 'Etsy';

export type ContentStatus = 'idea' | 'drafting' | 'ready' | 'posted';

export type ContentVibe =
  | 'Cozy Tip'
  | 'Educational'
  | 'Promo'
  | 'BTS'
  | 'Storytime';

export interface ContentChecklist {
  hook: boolean;
  visual: boolean;
  caption: boolean;
  posted: boolean;
}

export interface ContentPost {
  id: string;
  title: string;
  status: ContentStatus;
  platform: ContentPlatform;
  vibe: ContentVibe;
  scheduledDate: string; // YYYY-MM-DD
  hook: string;
  caption: string;
  hashtags: string;
  notes: string;
  checklist: ContentChecklist;
  createdAt: string;
}



