"use client";

import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/routing";
import { useLocale } from "next-intl";
import { BookOpen, Search } from "lucide-react";
import { SURAH_LIST } from "@/lib/quranpedia";
import { MushafProgress, readMushafProgress } from "@/lib/mushafProgress";

type Surah = (typeof SURAH_LIST)[number];

interface Props {
  surahs: Surah[];
}

export default function MushafIndexClient({ surahs }: Props) {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const [query, setQuery] = useState("");
  const [resumeProgress, setResumeProgress] = useState<MushafProgress | null>(null);
  
  // كود اكتشاف الشاشة (هاتف أم حاسوب)
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      // إذا كان عرض الشاشة أقل من 768 بكسل يعتبره هاتفاً
      setIsMobile(window.innerWidth < 768);
    };
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  useEffect(() => {
    const syncProgress = () => {
      const progress = readMushafProgress();
      setResumeProgress(progress);
    };

    syncProgress();
    window.addEventListener("storage", syncProgress);
    window.addEventListener("quranpro:mushaf-progress-updated", syncProgress);
    window.addEventListener("focus", syncProgress);
    document.addEventListener("visibilitychange", syncProgress);

    return () => {
      window.removeEventListener("storage", syncProgress);
      window.removeEventListener("quranpro:mushaf-progress-updated", syncProgress);
      window.removeEventListener("focus", syncProgress);
      document.removeEventListener("visibilitychange", syncProgress);
    };
  }, []);

  const resumeSurah = useMemo(
    () => surahs.find((s) => s.id === resumeProgress?.surahId) ?? null,
    [surahs, resumeProgress?.surahId]
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        s.ar.includes(q) ||
        s.en.toLowerCase().includes(q) ||
        s.id.toString() === q
    );
  }, [query, surahs]);

  const label = (en: string, ar: string) => (isRtl ? ar : en);

  // =========================================================================
  // 1. تصميم الهاتف فقط (عدل هنا الأيقونات والأحجام كما تريد للهاتف)
  // =========================================================================
  if (isMobile) {
    return (
      <main className="min-h-screen bg-slate-50 pb-24 dark:bg-slate-950">
        <div className="relative border-b border-slate-200/50 bg-white pt-8 pb-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="mx-auto px-4">
            <div className="flex flex-col items-center gap-4 text-center">
              {/* أيقونة المصحف للهاتف (size={20}) */}
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md">
                <BookOpen size={20} />
              </div>

              <div>
                <p className="mb-1 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">
                  {label("Noble Quran", "القرآن الكريم")}
                </p>
                <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                  {label("Mushaf Reader", "المصحف الشريف")}
                </h1>
                <p className="mx-auto mt-2 max-w-xs text-xs font-medium text-slate-500 dark:text-slate-400">
                  {label("Read all 114 Surahs in Hafs narration", "تصفح القرآن الكريم كاملاً برواية حفص")}
                </p>
              </div>

              {/* شريط البحث للهاتف */}
              <div className="relative w-full">
                <div className="relative flex items-center">
                  <Search className="absolute start-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={label("Search Surah name or number…", "ابحث عن اسم السورة أو رقمها…")}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 ps-10 pe-4 text-sm font-medium text-slate-900 shadow-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {query && (
                <p className="text-xs font-bold text-slate-400">
                  {filtered.length} {label("result(s) found", "نتيجة")}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* متابعة القراءة للهاتف */}
        {resumeSurah && resumeProgress && (
          <div className="px-4 pt-5">
            <Link
              href={`/mushaf/${resumeSurah.id}?page=${resumeProgress.pageIndex + 1}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-black text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-300"
            >
              <BookOpen size={14} />
              {isRtl
                ? `متابعة ${resumeSurah.ar} - صفحة ${resumeProgress.pageIndex + 1}`
                : `Continue ${resumeSurah.en} - Page ${resumeProgress.pageIndex + 1}`}
            </Link>
          </div>
        )}

        {/* شبكة السور للهاتف (عمودان) */}
        <div className="px-4 pt-5">
          {filtered.length > 0 ? (
            <div className="grid grid-cols-2 gap-2.5">
              {filtered.map((surah) => (
                <Link
                  key={surah.id}
                  href={`/mushaf/${surah.id}`}
                  className="rounded-2xl border border-slate-200/70 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className={`mb-2.5 flex items-center justify-between ${isRtl ? 'flex-row-reverse' : ''}`}>
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-50 text-[11px] font-black text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {surah.id}
                    </div>
                    <span className={`rounded-md px-2 py-0.5 text-[9px] font-black ${surah.type === "Meccan"
                      ? "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400"
                      : "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                      }`}>
                      {label(surah.type, surah.type === "Meccan" ? "مكية" : "مدنية")}
                    </span>
                  </div>

                  <p className="text-lg font-black text-slate-900 dark:text-slate-100" dir="rtl">
                    {surah.ar}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {surah.en}
                  </p>

                  <div className={`mt-3 flex items-center ${isRtl ? 'justify-start' : 'justify-end'}`}>
                    <span className="rounded-md bg-slate-50 px-2 py-0.5 text-[9px] font-black text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {surah.ayahs} {label("ayahs", "آية")}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white py-16 dark:border-slate-700 dark:bg-slate-900">
              <span className="mb-3 text-4xl opacity-40">📖</span>
              <p className="text-base font-black text-slate-700 dark:text-slate-200">
                {label("No Surahs found", "لا توجد نتائج")}
              </p>
              <button
                onClick={() => setQuery("")}
                className="mt-4 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white"
              >
                {label("Clear search", "مسح البحث")}
              </button>
            </div>
          )}
        </div>
      </main>
    );
  }

  // =========================================================================
  // 2. تصميم الحاسوب فقط (كما كان تماماً بدون أي تغيير)
  // =========================================================================
  return (
    <main className="min-h-screen bg-slate-50 pb-32 dark:bg-slate-950">
      <div className="relative border-b border-slate-200/50 bg-white pt-16 pb-10 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_120%,rgba(16,185,129,0.08),transparent_70%)]" />
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-900/20">
              <BookOpen size={28} />
            </div>

            <div>
              <p className="mb-2 text-xs font-black uppercase tracking-[0.25em] text-emerald-600">
                {label("Noble Quran", "القرآن الكريم")}
              </p>
              <h1 className="text-5xl font-black tracking-tight text-slate-900 dark:text-slate-100 md:text-6xl">
                {label("Mushaf Reader", "المصحف الشريف")}
              </h1>
              <p className="mx-auto mt-4 max-w-md text-base font-medium text-slate-500 dark:text-slate-400">
                {label(
                  "Read all 114 Surahs in Hafs narration ",
                  "تصفح القرآن الكريم كاملاً برواية حفص "
                )}
              </p>
            </div>
            <div className="group relative w-full max-w-md">
              <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 blur transition-opacity duration-500 group-focus-within:opacity-20" />
              <div className="relative flex items-center">
                <Search className="absolute start-4 h-5 w-5 text-slate-400 group-focus-within:text-emerald-500 transition-colors" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={label("Search Surah name or number…", "ابحث عن اسم السورة أو رقمها…")}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-4 ps-12 pe-6 font-medium text-slate-900 shadow-sm outline-none transition-all focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
            </div>

            {/* Result count */}
            {query && (
              <p className="text-sm font-bold text-slate-400">
                {filtered.length} {label("result(s) found", "نتيجة")}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* ── Resume reading section ── */}
      <div className="mx-auto max-w-7xl px-6 pt-12">
        {resumeSurah && resumeProgress && (
          <Link
            href={`/mushaf/${resumeSurah.id}?page=${resumeProgress.pageIndex + 1}`}
            className="inline-flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-black text-emerald-700 shadow-sm transition-colors hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-300 dark:hover:bg-emerald-900/30"
          >
            <BookOpen size={16} />
            {isRtl
              ? `متابعة ${resumeSurah.ar} - صفحة ${resumeProgress.pageIndex + 1}`
              : `Continue ${resumeSurah.en} - Page ${resumeProgress.pageIndex + 1}`}
          </Link>
        )}
      </div>

      {/* ── Surah grid ── */}
      <div className="mx-auto max-w-7xl px-6 pt-12">
        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((surah) => (
              <Link
                key={surah.id}
                href={`/mushaf/${surah.id}`}
                className="group relative rounded-[24px] border border-slate-200/70 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-xl hover:shadow-emerald-900/10 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-600/60"
              >
                <div className={`mb-4 flex items-center justify-between ${isRtl ? 'flex-row-reverse' : ''}`}>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-xs font-black text-slate-500 transition-colors group-hover:bg-emerald-500 group-hover:text-white dark:bg-slate-800 dark:text-slate-400">
                    {surah.id}
                  </div>

                  <span className={`rounded-lg px-2.5 py-1 text-[10px] font-black uppercase tracking-wider ${surah.type === "Meccan"
                    ? "bg-amber-50 text-amber-600 dark:bg-amber-900/20 dark:text-amber-400"
                    : "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                    }`}>
                    {label(surah.type, surah.type === "Meccan" ? "مكية" : "مدنية")}
                  </span>
                </div>

                <p
                  className="text-2xl font-black leading-tight text-slate-900 transition-colors group-hover:text-emerald-700 dark:text-slate-100 dark:group-hover:text-emerald-400"
                  dir="rtl"
                >
                  {surah.ar}
                </p>

                <p className="mt-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {surah.en}
                </p>

                <div className={`mt-5 flex items-center ${isRtl ? 'justify-start' : 'justify-end'}`}>
                  <span className="rounded-lg bg-slate-50 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {surah.ayahs} {label("ayahs", "آية")}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-[40px] border border-dashed border-slate-200 bg-white py-32 dark:border-slate-700 dark:bg-slate-900">
            <span className="mb-4 text-5xl opacity-40">📖</span>
            <p className="text-lg font-black text-slate-700 dark:text-slate-200">
              {label("No Surahs found", "لا توجد نتائج")}
            </p>
            <button
              onClick={() => setQuery("")}
              className="mt-6 rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
            >
              {label("Clear search", "مسح البحث")}
            </button>
          </div>
        )}
      </div>
    </main>
  );
}


