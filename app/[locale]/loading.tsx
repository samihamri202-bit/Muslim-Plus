export default function Loading() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
      <p className="mt-4 animate-pulse font-medium text-emerald-900 dark:text-emerald-300">
        Loading Quran Explorer...
      </p>
    </div>
  );
}