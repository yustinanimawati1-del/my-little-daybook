import React from 'react';
import { AuthScreen } from './components/auth/AuthScreen';
import { PremiumActivationPage } from './components/auth/PremiumActivationPage';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { BearDoodle } from './components/doodles/DoodleIcons';
import { AppShell } from './components/layout/AppShell';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { ReminderSchedulerBanner } from './components/reminders/ReminderSchedulerBanner';
import { AppProvider, useApp } from './context/AppContext';
import { CreativeProvider } from './context/CreativeContext';
import { GrowthProvider } from './context/GrowthContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookJournalPage } from './pages/BookJournalPage';
import { BrainDumpPage } from './pages/BrainDumpPage';
import { BudgetTrackerPage } from './pages/BudgetTrackerPage';
import { BusinessPage } from './pages/BusinessPage';
import { CalendarPage } from './pages/CalendarPage';
import { ChatPlannerPage } from './pages/ChatPlannerPage';
import { ContentPlannerPage } from './pages/ContentPlannerPage';
import { CycleTrackerPage } from './pages/CycleTrackerPage';
import { DailyPlannerPage } from './pages/DailyPlannerPage';
import { FocusTimerPage } from './pages/FocusTimerPage';
import { GoalsPage } from './pages/GoalsPage';
import { GroceryListPage } from './pages/GroceryListPage';
import { GrowthGardenPage } from './pages/GrowthGardenPage';
import { HabitTrackerPage } from './pages/HabitTrackerPage';
import { KidsPage } from './pages/KidsPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { NotesPage } from './pages/NotesPage';
import { OccasionsPage } from './pages/OccasionsPage';
import { ReadingListPage } from './pages/ReadingListPage';
import { RecipesPage } from './pages/RecipesPage';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';
import { StudentNotesPage } from './pages/StudentNotesPage';
import { TrashPage } from './pages/TrashPage';
import { TravelPlannerPage } from './pages/TravelPlannerPage';
import { VisionBoardPage } from './pages/VisionBoardPage';

const AppContent: React.FC = () => {
  const { user, isLoading, entitlementLoading, isPremiumActive, isAdmin, activeSection } = useApp();

  if (isLoading || (user && entitlementLoading)) {
    return (
      <div className="stationery-grid-bg flex min-h-screen flex-col items-center justify-center gap-3">
        <BearDoodle size={56} className="animate-pulse" />
        <p className="font-hand text-2xl text-[var(--ink-secondary)]">
          Opening your daybook...
        </p>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (!isPremiumActive) {
    return <PremiumActivationPage />;
  }

  if (!user.onboardingCompleted) {
    return <OnboardingFlow />;
  }

  return (
    <AppShell>
      {activeSection === 'dashboard' && <DashboardPage />}
      {activeSection === 'daily' && <DailyPlannerPage />}
      {activeSection === 'calendar' && <CalendarPage />}
      {activeSection === 'goals' && <GoalsPage />}
      {activeSection === 'habits' && <HabitTrackerPage />}
      {activeSection === 'meals' && <MealPlannerPage />}
      {activeSection === 'groceries' && <GroceryListPage />}
      {activeSection === 'budget' && <BudgetTrackerPage />}
      {activeSection === 'notes' && <NotesPage />}
      {activeSection === 'chat' && <ChatPlannerPage />}
      {activeSection === 'bookjournal' && <BookJournalPage />}
      {activeSection === 'studentnotes' && <StudentNotesPage />}
      {activeSection === 'kids' && <KidsPage />}
      {activeSection === 'business' && <BusinessPage />}
      {activeSection === 'contentplanner' && <ContentPlannerPage />}
      {activeSection === 'braindump' && <BrainDumpPage />}
      {activeSection === 'vision' && <VisionBoardPage />}
      {activeSection === 'focus' && <FocusTimerPage />}
      {activeSection === 'travel' && <TravelPlannerPage />}
      {activeSection === 'reading' && <ReadingListPage />}
      {activeSection === 'occasions' && <OccasionsPage />}
      {activeSection === 'recipes' && <RecipesPage />}
      {activeSection === 'reminders' && <RemindersPage />}
      {activeSection === 'cycle' && <CycleTrackerPage />}
      {activeSection === 'growth' && <GrowthGardenPage />}
      {activeSection === 'trash' && <TrashPage />}
      {activeSection === 'settings' && <SettingsPage />}
      {activeSection === 'admin' && isAdmin && <AdminDashboardPage />}
      <ReminderSchedulerBanner />
    </AppShell>
  );
};

export function App() {
  return (
    <AppProvider>
      <CreativeProvider>
        <GrowthProvider>
          <AppContent />
        </GrowthProvider>
      </CreativeProvider>
    </AppProvider>
  );
}

export default App;
