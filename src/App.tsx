import React from 'react';
import { AuthScreen } from './components/auth/AuthScreen';
import { UniversalStickerPickerModal } from './components/creative/UniversalStickerPickerModal';
import { DashboardPage } from './components/dashboard/DashboardPage';
import { BearDoodle } from './components/doodles/DoodleIcons';
import { AppShell } from './components/layout/AppShell';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { ReminderSchedulerBanner } from './components/reminders/ReminderSchedulerBanner';
import { CompactWidgetView } from './components/widget/CompactWidgetView';
import { AppProvider, useApp } from './context/AppContext';
import { CreativeProvider } from './context/CreativeContext';
import { BudgetTrackerPage } from './pages/BudgetTrackerPage';
import { CalendarPage } from './pages/CalendarPage';
import { DailyPlannerPage } from './pages/DailyPlannerPage';
import { GoalsPage } from './pages/GoalsPage';
import { GroceryListPage } from './pages/GroceryListPage';
import { HabitTrackerPage } from './pages/HabitTrackerPage';
import { MealPlannerPage } from './pages/MealPlannerPage';
import { MyCollectionPage } from './pages/MyCollectionPage';
import { NotesPage } from './pages/NotesPage';
import { PhotoJournalPage } from './pages/PhotoJournalPage';
import { RemindersPage } from './pages/RemindersPage';
import { SettingsPage } from './pages/SettingsPage';
import { StickerStudioPage } from './pages/StickerStudioPage';
import { TrashPage } from './pages/TrashPage';

const AppContent: React.FC = () => {
  const { user, isLoading, activeSection, widgetMode, setWidgetMode } = useApp();

  if (isLoading) {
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

  if (!user.onboardingCompleted) {
    return <OnboardingFlow />;
  }

  if (widgetMode) {
    return <CompactWidgetView onExitWidgetMode={() => setWidgetMode(false)} />;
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
      {activeSection === 'reminders' && <RemindersPage />}
      {activeSection === 'photos' && <PhotoJournalPage />}
      {activeSection === 'stickers' && <StickerStudioPage />}
      {activeSection === 'collection' && <MyCollectionPage />}
      {activeSection === 'trash' && <TrashPage />}
      {activeSection === 'settings' && <SettingsPage />}
      <ReminderSchedulerBanner />
      <UniversalStickerPickerModal />
    </AppShell>
  );
};

export function App() {
  return (
    <AppProvider>
      <CreativeProvider>
        <AppContent />
      </CreativeProvider>
    </AppProvider>
  );
}

export default App;
