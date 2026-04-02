"use client";

import { useState, useEffect } from "react";
import { BookOpen, RefreshCcw } from "lucide-react";
import { readMushafProgress, MushafProgress } from "@/lib/mushafProgress";
import Link from "next/link";
import { useLocale } from "next-intl";

type KhatmaState = {
  targetDays: number;
  pagesRead: number;
  startDate: string;
  isStarted: boolean;
};

export default function KhatmaSection({ isRtl }: { isRtl: boolean }) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [khatmaState, setKhatmaState] = useState<KhatmaState | null>(null);

  const [inputPages, setInputPages] = useState("");
  const [mushafMarker, setMushafMarker] = useState<MushafProgress | null>(null);
  const appLocale = useLocale();

  useEffect(() => {
    const saved = localStorage.getItem("quranpro_khatma");
    let timeoutId: number | null = null;

    if (saved) {
      timeoutId = window.setTimeout(() => {
        setKhatmaState(JSON.parse(saved));
      }, 0);
    }

    const markerTimeoutId = window.setTimeout(() => {
      setMushafMarker(readMushafProgress());
    }, 0);
    setIsLoaded(true);

    return () => {
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      window.clearTimeout(markerTimeoutId);
    };
  }, []);

  useEffect(() => {
    const syncMarker = () => setMushafMarker(readMushafProgress());

    window.addEventListener("storage", syncMarker);
    window.addEventListener("quranpro:mushaf-progress-updated", syncMarker);
    window.addEventListener("focus", syncMarker);
    document.addEventListener("visibilitychange", syncMarker);

    return () => {
      window.removeEventListener("storage", syncMarker);
      window.removeEventListener("quranpro:mushaf-progress-updated", syncMarker);
      window.removeEventListener("focus", syncMarker);
      document.removeEventListener("visibilitychange", syncMarker);
    };
  }, []);

  const saveState = (newState: KhatmaState | null) => {
    setKhatmaState(newState);
    localStorage.setItem("quranpro_khatma", JSON.stringify(newState));
  };

  const startKhatma = (days: number) => {
    const newState = {
      targetDays: days,
      pagesRead: 0,
      startDate: new Date().toISOString(),
      isStarted: true
    };
    saveState(newState);
  };

  const addPages = () => {
    const toAdd = parseInt(inputPages);
    if (!isNaN(toAdd) && toAdd > 0 && khatmaState) {
      const newTotal = Math.min(khatmaState.pagesRead + toAdd, 604);
      saveState({ ...khatmaState, pagesRead: newTotal });
      setInputPages("");
    }
  };

  const syncFromMushaf = () => {
    if (mushafMarker?.globalPage && khatmaState) {
      if (mushafMarker.globalPage > khatmaState.pagesRead) {
        saveState({ ...khatmaState, pagesRead: mushafMarker.globalPage });
      }
    }
  };

  const resetKhatma = () => {
    if (confirm(isRtl ? "هل أنت متأكد من إنشاء ختمة جديدة ومسح البيانات الحالية؟" : "Are you sure you want to start a new Khatma and clear current progress?")) {
      saveState(null);
    }
  };

  if (!isLoaded) return null;

  return (
    <section>
      <div className="flex items-center gap-3 mb-6 md:mb-8">
        <div className="h-10 w-10 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-xl flex items-center justify-center">
          <BookOpen size={20} />
        </div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100">{isRtl ? 'متابعة الختمة' : 'Khatma Tracker'}</h2>
      </div>

      {!khatmaState?.isStarted ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-8 md:p-12 text-center shadow-sm relative overflow-hidden">
          <BookOpen size={48} className="mx-auto mb-6 text-indigo-300 dark:text-indigo-800/50 relative z-10" />
          <h3 className="text-xl md:text-2xl font-black mb-4 text-slate-800 dark:text-slate-200 relative z-10">
            {isRtl ? "ابدأ ختمة جديدة" : "Start a new Khatma"}
          </h3>
          <p className="text-slate-500 max-w-lg mx-auto mb-8 font-bold relative z-10">
            {isRtl
              ? "حدد المدة التي تريد أن تختم فيها القرآن الكريم، وسنقوم بحساب الورد اليومي لك ومتابعة تقدمك."
              : "Set your target duration to complete reading the Holy Quran, and we will calculate your daily reading required to track your progress."}
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-8 relative z-10">
            {[15, 30, 45, 60].map(days => (
              <button
                key={days}
                onClick={() => startKhatma(days)}
                className="px-6 py-3 bg-indigo-50 dark:bg-indigo-900/20 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 font-black rounded-2xl transition-all"
              >
                {days} {isRtl ? "يوماً" : "Days"}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[32px] p-6 md:p-10 shadow-sm relative overflow-hidden transition-all duration-300">
          {/* Background decoration */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-indigo-50 dark:bg-indigo-900/10 rounded-full blur-3xl opacity-50 z-0 pointer-events-none"></div>

          <div className="relative z-10">
            <div className={`flex flex-col md:flex-row gap-8 lg:gap-12 items-center ${isRtl ? 'md:flex-row-reverse' : ''}`}>

              {/* Progress Circle Visual */}
              <div className="shrink-0 relative">
                <svg className="w-48 h-48 transform -rotate-90">
                  <circle cx="96" cy="96" r="88" strokeWidth="12" className="stroke-slate-100 dark:stroke-slate-800 fill-none" />
                  <circle cx="96" cy="96" r="88" strokeWidth="12"
                    className="stroke-indigo-500 dark:stroke-indigo-400 fill-none"
                    strokeLinecap="round"
                    strokeDasharray={88 * 2 * Math.PI}
                    strokeDashoffset={(88 * 2 * Math.PI) - (((khatmaState.pagesRead / 604) * 100) / 100) * (88 * 2 * Math.PI)}
                    style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                    {Math.round((khatmaState.pagesRead / 604) * 100)}%
                  </span>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{isRtl ? "مكتمل" : "Completed"}</span>
                </div>
              </div>

              {/* Stats & Actions */}
              <div className="flex-1 w-full space-y-8">
                <div className={`grid grid-cols-2 lg:grid-cols-3 gap-4 ${isRtl ? 'text-right' : 'text-left'}`}>

                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 md:p-5">
                    <p className="text-xs font-bold text-slate-400 mb-1">{isRtl ? "الصفحات المقروءة" : "Pages Read"}</p>
                    <p className={`text-2xl font-black flex items-baseline gap-1 ${isRtl ? 'flex-row-reverse justify-end' : ''}`}>
                      <span className="text-slate-800 dark:text-slate-200">{khatmaState.pagesRead}</span>
                      <span className="text-sm text-slate-400">{isRtl ? "604 / " : " / 604"}</span>
                    </p>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 md:p-5">
                    <p className="text-xs font-bold text-slate-400 mb-1">{isRtl ? "الهدف اليومي" : "Daily Target"}</p>
                    <p className={`text-2xl font-black text-slate-800 dark:text-slate-200 flex items-baseline gap-1 ${isRtl ? 'flex-row-reverse justify-end' : ''}`}>
                      ~{Math.ceil(604 / khatmaState.targetDays)} <span className="text-sm text-slate-400">{isRtl ? "صفحة" : "pages"}</span>
                    </p>
                  </div>

                  <div className={`col-span-2 lg:col-span-1 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100/50 dark:border-indigo-800/50 rounded-2xl p-4 md:p-5 ${isRtl ? 'text-right' : 'text-left'}`}>
                    <p className="text-xs font-bold text-indigo-500 dark:text-indigo-400 mb-2">{isRtl ? "أضف ما قرأته" : "Add Pages Read"}</p>
                    <div className={`flex gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
                      <input
                        type="number"
                        min="1"
                        max="604"
                        value={inputPages}
                        onChange={(e) => setInputPages(e.target.value)}
                        placeholder="0"
                        className="w-full bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800/50 rounded-xl px-3 py-2 text-center font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner"
                        onKeyDown={(e) => { if (e.key === 'Enter') addPages(); }}
                      />
                      <button
                        onClick={addPages}
                        disabled={!inputPages}
                        className="bg-indigo-500 text-white rounded-xl px-5 py-2 font-black hover:bg-indigo-600 disabled:opacity-50 transition-colors shadow-md shadow-indigo-500/20"
                      >
                        +
                      </button>
                    </div>
                  </div>

                </div>

                {mushafMarker ? (
                  <div className={`flex flex-wrap gap-3 mt-4 ${isRtl ? 'justify-start' : 'justify-end'}`}>
                    <Link
                      href={`/${appLocale}/mushaf/${mushafMarker.surahId}?page=${mushafMarker.pageIndex + 1}`}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                    >
                      <BookOpen size={16} />
                      {isRtl ? "إكمال القراءة من المصحف" : "Continue Reading"}
                    </Link>

                    {mushafMarker.globalPage && khatmaState.pagesRead < mushafMarker.globalPage && (
                      <button
                        onClick={syncFromMushaf}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 rounded-xl text-sm font-bold hover:bg-emerald-100 transition shadow-sm"
                      >
                        <RefreshCcw size={16} />
                        {isRtl
                          ? `مزامنة الختمة (لصفحة ${mushafMarker.globalPage})`
                          : `Sync Progress (To Page ${mushafMarker.globalPage})`}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className={`flex flex-wrap gap-3 mt-4 ${isRtl ? 'justify-start' : 'justify-end'}`}>
                    <Link
                      href={`/${appLocale}/mushaf/1?page=1`}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 rounded-xl text-sm font-bold hover:bg-emerald-100 transition shadow-sm"
                    >
                      <BookOpen size={16} />
                      {isRtl ? "ابدأ القراءة الآن" : "Start Reading Now"}
                    </Link>
                  </div>
                )}

                <div className={`flex ${isRtl ? 'justify-start' : 'justify-end'}`}>
                  <button
                    onClick={resetKhatma}
                    className="text-xs font-bold text-slate-400 hover:text-red-500 dark:hover:text-red-400 underline decoration-slate-300 dark:decoration-slate-700 underline-offset-4 transition-colors"
                  >
                    {isRtl ? "تصفير وإعادة ضبط الختمة" : "Reset & Restart Khatma"}
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

    </section>
  );
}
