"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { QpAyah } from "@/lib/quranpedia";
import { MushafProgress, readMushafProgress, saveMushafProgress } from "@/lib/mushafProgress";
import { ChevronLeft, ChevronRight, BookOpen, X, Loader2, AlertCircle } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  ayahs: QpAyah[];
  surahId: number;
  locale: string;
  prevSurahId: number | null;
  nextSurahId: number | null;
}

interface PageGroup {
  pageNumber: number;
  ayahs: QpAyah[];
}

interface TafseerEntry {
  aya: string;
  arabic_text: string;
  translation: string;
  footnotes: string | null;
}

interface ActiveTafseer {
  ayahNumber: number;
  entry: TafseerEntry;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AyahList({ ayahs, surahId, locale, prevSurahId, nextSurahId }: Props) {
  const isRtl = locale === "ar";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const appLocale = useLocale();
  const [savedMarker, setSavedMarker] = useState<MushafProgress | null>(() => readMushafProgress());
  const [hasTouchedPage, setHasTouchedPage] = useState(false);

  // ── Tafseer state ──────────────────────────────────────────────────────────
  // Cache: surahId → TafseerEntry[]  (survives re-renders, cleared on navigation)
  const tafseerCache = useRef<Map<number, TafseerEntry[]>>(new Map());
  const [activeTafseer, setActiveTafseer] = useState<ActiveTafseer | null>(null);
  const [tafseerLoading, setTafseerLoading] = useState(false);
  const [tafseerError, setTafseerError] = useState<string | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // ── Page grouping ──────────────────────────────────────────────────────────
  const pages: PageGroup[] = useMemo(() => {
    const map = new Map<number, QpAyah[]>();
    for (const ayah of ayahs) {
      if (!map.has(ayah.page_number)) map.set(ayah.page_number, []);
      map.get(ayah.page_number)!.push(ayah);
    }
    return Array.from(map.entries()).map(([pageNumber, pageAyahs]) => ({
      pageNumber,
      ayahs: pageAyahs,
    }));
  }, [ayahs]);

  const totalPages = pages.length;

  const currentIndex = useMemo(() => {
    const raw = searchParams.get("page");
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= totalPages) {
      return parsed - 1;
    }
    return 0;
  }, [searchParams, totalPages]);

  const currentPage = pages[currentIndex];
  const savedPageForCurrentSurah = savedMarker?.surahId === surahId ? savedMarker.pageIndex : null;
  const isMarkerDirty = hasTouchedPage && savedPageForCurrentSurah !== currentIndex;

  // ── Unsaved-page warning ───────────────────────────────────────────────────
  useEffect(() => {
    if (!isMarkerDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isMarkerDirty]);

  // ── Restore saved progress ────────────────────────────────────────────────
  useEffect(() => {
    if (searchParams.get("page")) return;
    const progress = readMushafProgress();
    if (!progress || progress.surahId !== surahId) return;
    if (progress.pageIndex < 0 || progress.pageIndex >= totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(progress.pageIndex + 1));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [pathname, router, searchParams, surahId, totalPages]);

  // ── Escape key dismisses tafseer 
  useEffect(() => {
    if (!activeTafseer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveTafseer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeTafseer]);

  // ── Lock body scroll when panel is open 
  useEffect(() => {
    if (activeTafseer) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [activeTafseer]);

  // ── Tafseer fetch with cache 
  const openTafseer = useCallback(async (ayahNumber: number) => {
    setTafseerError(null);

    // Serve from cache if available
    const cached = tafseerCache.current.get(surahId);
    if (cached) {
      const entry = cached.find((e) => e.aya === String(ayahNumber));
      if (entry) {
        setActiveTafseer({ ayahNumber, entry });
        return;
      }
    }

    // Otherwise fetch
    setTafseerLoading(true);
    // Show loading state immediately by setting active with a placeholder
    setActiveTafseer({ ayahNumber, entry: { aya: String(ayahNumber), arabic_text: "", translation: "", footnotes: null } });

    try {
      const res = await fetch(
        `https://quranenc.com/api/translation/sura/arabic_moyassar/${surahId}`
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: { result: TafseerEntry[] } = await res.json();
      const entries = data.result ?? [];
      tafseerCache.current.set(surahId, entries);

      const entry = entries.find((e) => e.aya === String(ayahNumber));
      if (entry) {
        setActiveTafseer({ ayahNumber, entry });
      } else {
        setTafseerError(isRtl ? "لم يُعثر على تفسير لهذه الآية." : "Tafseer not found for this ayah.");
      }
    } catch {
      setTafseerError(
        isRtl
          ? "تعذّر تحميل التفسير. تحقق من اتصالك بالإنترنت."
          : "Failed to load tafseer. Check your connection."
      );
    } finally {
      setTafseerLoading(false);
    }
  }, [surahId, isRtl]);

  // ── Navigation helpers ────────────────────────────────────────────────────
  const saveCurrentMarker = () => {
    const marker: MushafProgress = { surahId, pageIndex: currentIndex, updatedAt: Date.now() };
    saveMushafProgress(marker);
    setSavedMarker(marker);
    setHasTouchedPage(false);
  };

  const goToPage = (index: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(index + 1));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    setHasTouchedPage(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      goToPage(currentIndex - 1);
    } else if (prevSurahId) {
      router.push(`/${appLocale}/mushaf/${prevSurahId}?page=1`);
    }
  };

  const goNext = () => {
    if (currentIndex < totalPages - 1) {
      goToPage(currentIndex + 1);
    } else if (nextSurahId) {
      router.push(`/${appLocale}/mushaf/${nextSurahId}?page=1`);
    }
  };

  if (!currentPage) return null;

  const isFirstPage = currentIndex === 0;
  const isLastPage = currentIndex === totalPages - 1;

  return (
    <>
      <div className="space-y-6" dir="rtl">
        {/* ── Page card ── */}
        <div className="overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {/* Card header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <BookOpen size={13} className="text-emerald-500" />
              <span className="text-xs font-black tracking-wider text-slate-500 dark:text-slate-400" style={{ fontFamily: "sans-serif" }}>
                {isRtl ? `صفحة ${currentPage.pageNumber}` : `Page ${currentPage.pageNumber}`}
              </span>
            </div>
            {totalPages > 1 && (
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-600" style={{ fontFamily: "sans-serif" }}>
                {currentIndex + 1} / {totalPages}
              </span>
            )}
          </div>

          {/* Flowing Arabic text */}
          <div className="px-6 py-10 sm:px-10">
            <div
              className="select-text text-[1rem] text-slate-900 sm:text-[1.55rem] dark:text-slate-100"
              style={{
                fontFamily: "'Scheherazade New', 'Amiri', 'KFGQPC Uthmanic Script HAFS', serif",
                lineHeight: "3.2",
                textAlign: "justify",
              }}
            >
              {currentPage.ayahs.map((ayah) => (
                <AyahFragment
                  key={ayah.id}
                  ayah={ayah}
                  onPress={openTafseer}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ── Pagination ── */}
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {isRtl
                ? `العلامة الحالية: صفحة ${currentIndex + 1}${isMarkerDirty ? " (غير محفوظة)" : ""}`
                : `Current marker: Page ${currentIndex + 1}${isMarkerDirty ? " (unsaved)" : ""}`}
            </p>
            <button
              type="button"
              onClick={saveCurrentMarker}
              className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white transition-colors hover:bg-emerald-700"
            >
              {isRtl ? "حفظ العلامة" : "Save marker"}
            </button>
          </div>

          <div className="flex items-center justify-between gap-2" dir="ltr">
            {/* Prev */}
            <button
              onClick={goPrev}
              disabled={isFirstPage && !prevSurahId}
              className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-emerald-400 hover:text-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 sm:px-5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <ChevronLeft size={16} className="shrink-0" />
              <span className="hidden sm:inline">
                {isFirstPage && prevSurahId ? (isRtl ? "السورة السابقة" : "Prev Surah") : (isRtl ? "السابقة" : "Prev")}
              </span>
            </button>

            {totalPages > 1 && (
              <>
                {/* Mobile Select Pagination */}
                <div className="flex sm:hidden">
                  <label
                    className="relative flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-black shadow-sm dark:border-slate-700 dark:bg-slate-900"
                    style={{ fontFamily: "sans-serif", fontSize: "0.875rem" }}
                  >
                    <span className="text-emerald-600 dark:text-emerald-400">{currentIndex + 1}</span>
                    <span className="text-slate-300 dark:text-slate-600">/</span>
                    <span className="text-slate-700 dark:text-slate-200">{totalPages}</span>
                    <select
                      value={currentIndex}
                      onChange={(e) => goToPage(Number(e.target.value))}
                      className="absolute inset-0 cursor-pointer opacity-0"
                      aria-label={isRtl ? "انتقل إلى صفحة" : "Jump to page"}
                    >
                      {pages.map((pg, i) => (
                        <option key={i} value={i}>
                          {isRtl ? `صفحة ${pg.pageNumber}` : `Page ${pg.pageNumber}`} ({i + 1}/{totalPages})
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Desktop Pagination */}
                <div className="hidden items-center gap-1.5 sm:flex" style={{ fontFamily: "sans-serif" }}>
                  {buildPaginationItems(currentIndex, totalPages).map((item, i) =>
                    item === "…" ? (
                      <span key={`e-${i}`} className="w-8 select-none text-center text-sm text-slate-400 dark:text-slate-600">
                        ···
                      </span>
                    ) : (
                      <button
                        key={item}
                        onClick={() => goToPage(item as number)}
                        className={`h-9 min-w-[2.25rem] rounded-xl px-1 text-xs font-black transition-all duration-200 ${currentIndex === item
                            ? "scale-110 bg-emerald-600 text-white shadow-md shadow-emerald-900/20"
                            : "bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-400"
                          }`}
                      >
                        {(item as number) + 1}
                      </button>
                    )
                  )}
                </div>
              </>
            )}

            {/* Next */}
            <button
              onClick={goNext}
              disabled={isLastPage && !nextSurahId}
              className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-emerald-400 hover:text-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 sm:px-5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <span className="hidden sm:inline">
                {isLastPage && nextSurahId ? (isRtl ? "السورة التالية" : "Next Surah") : (isRtl ? "التالية" : "Next")}
              </span>
              <ChevronRight size={16} className="shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* ── Tafseer Bottom Sheet ───────────────────────────────────────────────── */}
      {/* Backdrop */}
      <div
        onClick={() => setActiveTafseer(null)}
        className={`fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${activeTafseer ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        aria-hidden="true"
      />

      {/* Sheet */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={isRtl ? "تفسير الآية" : "Ayah Tafseer"}
        className={`fixed bottom-0 left-0 right-0 z-[120] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${activeTafseer ? "translate-y-0" : "translate-y-full"
          }`}
        style={{ willChange: "transform" }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 bg-white dark:bg-slate-900 rounded-t-[32px] border-t border-x border-slate-200/70 dark:border-slate-700/70">
          <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        <div className="bg-white dark:bg-slate-900 border-x border-b border-slate-200/70 dark:border-slate-700/70 overflow-hidden"
          style={{ maxHeight: "80svh" }}
        >
          {/* Sheet header */}
          <div className="sticky top-0 z-10 flex items-center justify-between bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3" dir="rtl">
              {/* Ayah number badge */}
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-900/20"
                style={{ fontFamily: "sans-serif", fontSize: "0.75rem", fontWeight: 900 }}
              >
                {activeTafseer?.ayahNumber}
              </div>
              <div dir="rtl">
                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400"
                  style={{ fontFamily: "sans-serif" }}
                >
                  {isRtl ? "التفسير الميسّر" : "Simplified Tafseer"}
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5"
                  style={{ fontFamily: "sans-serif" }}
                >
                  {isRtl ? "المصدر: التفسير الميسّر" : "Source: Al-Tafseer Al-Muyassar"}
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTafseer(null)}
              className="flex h-9 w-9 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-90 transition-all"
              aria-label={isRtl ? "إغلاق" : "Close"}
            >
              <X size={18} />
            </button>
          </div>

          {/* Sheet body — scrollable */}
          <div className="overflow-y-auto overscroll-contain px-5 pb-10 pt-6"
            style={{ maxHeight: "calc(80svh - 80px)", WebkitOverflowScrolling: "touch" }}
          >
            {/* Loading */}
            {tafseerLoading && (
              <div className="flex flex-col items-center justify-center gap-3 py-12 text-emerald-600 dark:text-emerald-400">
                <Loader2 size={32} className="animate-spin" />
                <p className="text-sm font-bold" style={{ fontFamily: "sans-serif" }}>
                  {isRtl ? "جارٍ تحميل التفسير..." : "Loading tafseer..."}
                </p>
              </div>
            )}

            {/* Error */}
            {!tafseerLoading && tafseerError && (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30 p-6 text-center">
                <AlertCircle size={28} className="text-red-500" />
                <p className="text-sm font-bold text-red-700 dark:text-red-400" dir="rtl">
                  {tafseerError}
                </p>
              </div>
            )}

            {/* Content */}
            {!tafseerLoading && !tafseerError && activeTafseer?.entry.translation && (
              <div dir="rtl" className="space-y-6">
                {/* Original ayah text */}
                {activeTafseer.entry.arabic_text && (
                  <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/40 px-5 py-5">
                    <p
                      className="text-slate-800 dark:text-slate-100 leading-loose text-center"
                      style={{
                        fontFamily: "'Scheherazade New', 'Amiri', serif",
                        fontSize: "1.45rem",
                        lineHeight: "2.8",
                      }}
                    >
                      {activeTafseer.entry.arabic_text}
                    </p>
                  </div>
                )}

                {/* Divider with label */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-600"
                    style={{ fontFamily: "sans-serif" }}
                  >
                    {isRtl ? "التفسير" : "Explanation"}
                  </span>
                  <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
                </div>

                {/* Tafseer translation text */}
                <p
                  className="text-slate-800 dark:text-slate-200"
                  style={{
                    fontFamily: "'Scheherazade New', 'Amiri', serif",
                    fontSize: "1.25rem",
                    lineHeight: "2.6",
                  }}
                >
                  {activeTafseer.entry.translation}
                </p>

                {/* Footnotes */}
                {activeTafseer.entry.footnotes && (
                  <>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-600"
                        style={{ fontFamily: "sans-serif" }}
                      >
                        {isRtl ? "حواشٍ" : "Footnotes"}
                      </span>
                      <div className="flex-1 h-px bg-slate-100 dark:bg-slate-800" />
                    </div>
                    <p
                      className="text-slate-500 dark:text-slate-400"
                      style={{
                        fontFamily: "'Scheherazade New', 'Amiri', serif",
                        fontSize: "1.05rem",
                        lineHeight: "2.4",
                      }}
                    >
                      {activeTafseer.entry.footnotes}
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Pagination helper ────────────────────────────────────────────────────────

function buildPaginationItems(current: number, total: number): (number | "…")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i);
  }
  const items: (number | "…")[] = [];
  const addRange = (start: number, end: number) => {
    for (let i = start; i <= end; i++) items.push(i);
  };
  items.push(0);
  const windowStart = Math.max(1, current - 1);
  const windowEnd = Math.min(total - 2, current + 1);
  if (windowStart > 1) items.push("…");
  addRange(windowStart, windowEnd);
  if (windowEnd < total - 2) items.push("…");
  items.push(total - 1);
  return items;
}

// ─── Ayah Fragment ────────────────────────────────────────────────────────────

interface AyahFragmentProps {
  ayah: QpAyah;
  onPress: (ayahNumber: number) => void;
}

function AyahFragment({ ayah, onPress }: AyahFragmentProps) {
  return (
    <span>
      <span className="transition-colors duration-200">
        {ayah.text}
      </span>

      {/* Tappable ayah number badge */}
      <button
        type="button"
        onClick={() => onPress(ayah.number)}
        aria-label={`تفسير الآية ${ayah.number}`}
        className={[
          // Layout — keep the inline-flex badge shape
          "mx-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full align-middle",
          // Colours
          "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
          // Interaction
          "cursor-pointer select-none",
          "transition-all duration-200 ease-out",
          "hover:bg-emerald-600 hover:text-white hover:scale-110 hover:shadow-md hover:shadow-emerald-900/20",
          "active:scale-90",
          // Tap highlight (mobile)
          "touch-manipulation",
          // Focus ring for a11y
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
        ].join(" ")}
        style={{ fontSize: "0.65rem", fontWeight: 900, lineHeight: 1, verticalAlign: "middle", fontFamily: "sans-serif" }}
      >
        {ayah.number}
      </button>{" "}
    </span>
  );
}