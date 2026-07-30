import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { PublicLayout, RootErrorBoundary } from '@/components/layout';
import {
  DashboardLayout,
  DashboardProvider,
} from '@/components/dashboard';
import {
  HomePage,
  LoginPage,
  NotFoundPage,
  SignupPage,
  ForgotPasswordPage,
  ResetPasswordPage,
  DashboardOverviewPage,
  DashboardGoalsPage,
  DashboardHabitsPage,
  DashboardCalendarPage,
  DashboardNotesPage,
  DashboardProjectsPage,
  DashboardFinancePage,
  DashboardHealthPage,
  DashboardSettingsPage,
  DashboardHelpPage,
  DashboardTodayPage,
  DashboardInboxPage,
  DashboardTasksPage,
  DashboardTeamPage,
  DashboardReportsPage,
  DashboardProfilePage,
  DashboardBillingPage,
  DashboardKeyboardPage,
} from '@/pages';
import { queryClient } from '@/lib/query-client';

/**
 * App — top-level shell.
 *
 * Provider order:
 *   1. QueryClientProvider — server-state cache.
 *   2. BrowserRouter — routing context.
 *   3. DashboardProvider — sidebar state for /dashboard/*.
 *   4. RootErrorBoundary — last-resort renderer for render-phase crashes.
 *
 * Route groups:
 *   PublicLayout  — /, /login, /signup, /forgot-password
 *   DashboardLayout — /dashboard/* (collapsible sidebar shell)
 */
export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <RootErrorBoundary>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            <Route
              path="/dashboard"
              element={
                <DashboardProvider>
                  <DashboardLayout />
                </DashboardProvider>
              }
            >
              <Route index element={<DashboardOverviewPage />} />
              <Route path="today" element={<DashboardTodayPage />} />
              <Route path="inbox" element={<DashboardInboxPage />} />
              <Route path="goals" element={<DashboardGoalsPage />} />
              <Route path="habits" element={<DashboardHabitsPage />} />
              <Route path="calendar" element={<DashboardCalendarPage />} />
              <Route path="tasks" element={<DashboardTasksPage />} />
              <Route path="notes" element={<DashboardNotesPage />} />
              <Route path="projects" element={<DashboardProjectsPage />} />
              <Route path="team" element={<DashboardTeamPage />} />
              <Route path="reports" element={<DashboardReportsPage />} />
              <Route path="finance" element={<DashboardFinancePage />} />
              <Route path="health" element={<DashboardHealthPage />} />
              <Route path="profile" element={<DashboardProfilePage />} />
              <Route path="settings" element={<DashboardSettingsPage />} />
              <Route path="billing" element={<DashboardBillingPage />} />
              <Route path="keyboard" element={<DashboardKeyboardPage />} />
              <Route path="help" element={<DashboardHelpPage />} />
              <Route path="*" element={<DashboardOverviewPage />} />
            </Route>
          </Routes>
        </RootErrorBoundary>
      </BrowserRouter>
    </QueryClientProvider>
  );
}