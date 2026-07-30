import {
  AISuggestionsWidget,
  CalendarWidget,
  CodingProgressWidget,
  FinanceSummaryWidget,
  GoalProgressWidget,
  HabitTrackerWidget,
  ProductivityScoreWidget,
  RecentActivitiesWidget,
  StudyProgressWidget,
  TodaysTasksWidget,
} from '@/components/dashboard/widgets';

export function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-brand-400">
          Overview
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
          Your personal operating system
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Demo widgets — live data arrives as modules connect in later phases.
        </p>
      </header>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ProductivityScoreWidget />
        </div>
        <FinanceSummaryWidget />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <TodaysTasksWidget />
        <GoalProgressWidget />
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <StudyProgressWidget />
        <CodingProgressWidget />
        <HabitTrackerWidget />
        <CalendarWidget />
        <RecentActivitiesWidget />
        <AISuggestionsWidget />
      </section>
    </div>
  );
}
