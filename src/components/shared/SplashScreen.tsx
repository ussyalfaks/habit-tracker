export function SplashScreen() {
  return (
    <div
      data-testid="splash-screen"
      className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-brand-50 to-white px-6 text-center"
    >
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-600 text-white shadow-lg">
        <span aria-hidden="true" className="text-3xl font-bold">
          HT
        </span>
      </div>
      <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
        Habit Tracker
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Build small habits. Watch streaks grow.
      </p>
    </div>
  );
}
