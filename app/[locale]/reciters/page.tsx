"use client";

import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { getReciters, Reciter } from '../../../lib/api';
import { normalizeArabic } from '@/lib/arabicSearch';
import { Link } from '../../../i18n/routing';
import { Mic } from 'lucide-react';
export default function RecitersPage() {
  const { locale } = useParams();
  const [reciters, setReciters] = useState<Reciter[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getReciters(locale as string);
        setReciters(data);
      } catch (error) {
        console.error("Error fetching reciters:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [locale]);

  const preparedReciters = useMemo(
    () =>
      reciters.map((r) => ({
        ...r,
        searchText: normalizeArabic(r.name, true),
      })),
    [reciters]
  );

  const filteredReciters = useMemo(() => {
    const normalizedQuery = normalizeArabic(searchQuery, true);
    if (!normalizedQuery) return preparedReciters;

    return preparedReciters.filter((r) => r.searchText.includes(normalizedQuery));
  }, [searchQuery, preparedReciters]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white dark:bg-slate-950">
        <div className="relative">
          <div className="h-16 w-16 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-2 w-2 bg-emerald-600 rounded-full animate-ping"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 pb-40 dark:bg-slate-950">
      {/* 1. Sophisticated Hero Header */}
      <div className="relative overflow-hidden border-b border-slate-200/50 bg-white pt-16 pb-10 dark:border-slate-800 dark:bg-slate-900/60">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-96 h-96 bg-emerald-50 dark:bg-emerald-900/20 rounded-full blur-3xl opacity-50" />

        <div className="mx-auto max-w-7xl px-6 relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px w-10 bg-emerald-500"></span>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">
                  {locale === 'ar' ? 'نخبة القراء' : 'Elite Reciters'}
                </span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-4">
                {locale === 'ar' ? 'المصحف المرتل' : 'The Reciters'}
              </h1>
              <p className="text-lg text-slate-500 dark:text-slate-300 font-medium leading-relaxed">
                {locale === 'ar'
                  ? `اكتشف ${reciters.length} من أجمل الأصوات في العالم الإسلامي`
                  : `Explore ${reciters.length} of the most beautiful voices in the Islamic world.`}
              </p>
            </div>

            {/* Premium Search Container */}
            <div className="relative w-full lg:w-[450px] group">
              <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl blur opacity-10 group-focus-within:opacity-25 transition duration-500" />
              <div className="relative">
                <input
                  type="text"
                  placeholder={locale === 'ar' ? "ابحث عن القارئ..." : "Find a reciter..."}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all shadow-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-medium"
                />
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 group-focus-within:text-emerald-500 transition-colors">
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 mt-16">
        {/* 2. Reciters Grid with Animation */}
        {filteredReciters.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {filteredReciters.map((reciter) => (
              <Link
                key={reciter.id}
                href={`/reciters/${reciter.id}`}
                className="group relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-[40px] p-8 shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgba(16,185,129,0.1)] hover:border-emerald-100 dark:hover:border-emerald-600/60 transition-all duration-500 text-center flex flex-col items-center"
              >
                {/* 3D Avatar Effect */}
                <div className="relative mb-8">
                  <div className="absolute inset-0 bg-emerald-200 rounded-[32px] blur-2xl opacity-0 group-hover:opacity-40 transition-opacity duration-500" />
                  <div className="relative h-28 w-28 rounded-[32px] bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-800 text-emerald-700 dark:text-emerald-300 flex items-center justify-center text-4xl font-black shadow-inner border border-white dark:border-slate-700 group-hover:from-emerald-500 group-hover:to-emerald-600 group-hover:text-white transition-all duration-500">
                    {reciter.letter}
                  </div>
                  <div className="absolute -bottom-2 -right-2 h-10 w-10 bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-50 dark:border-slate-700 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                    <span className="text-lg">
                      <Mic />
                    </span>
                  </div>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug px-2">
                  {reciter.name}
                </h3>

                <div className="mt-5">
                  <span className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-black uppercase tracking-wider rounded-full border border-emerald-100/50 dark:border-emerald-700/40">
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" /></svg>
                    {reciter.moshaf.length} {locale === 'ar' ? 'روايات' : 'Narrations'}
                  </span>
                </div>

                {/* Refined CTA */}
                <div className="mt-8 pt-6 border-t border-slate-50 dark:border-slate-700 w-full flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm tracking-wide group-hover:gap-4 transition-all duration-300">
                  {locale === 'ar' ? 'استعرض السور' : 'Browse Surahs'}
                  <span className="text-lg">→</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          /* Empty State - Modernized */
          <div className="flex flex-col items-center justify-center py-40 bg-white dark:bg-slate-900 rounded-[50px] border-2 border-dashed border-slate-100 dark:border-slate-700">
            <div className="w-24 h-24 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center text-5xl mb-6 grayscale opacity-50">👤</div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-100 mb-2">
              {locale === 'ar' ? 'لا يوجد نتائج' : 'No reciters found'}
            </h3>
            <p className="text-slate-500 dark:text-slate-300 font-medium">
              {locale === 'ar' ? 'جرّب البحث عن اسم آخر' : 'We couldn\'t find a reciter with that name.'}
            </p>
            <button
              onClick={() => setSearchQuery("")}
              className="mt-8 px-8 py-3 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200 hover:bg-emerald-700 transition-all active:scale-95"
            >
              {locale === 'ar' ? 'عرض الكل' : 'Clear search'}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}