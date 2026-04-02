"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { QpAyah } from "@/lib/quranpedia";
import { MushafProgress, readMushafProgress, saveMushafProgress } from "@/lib/mushafProgress";
import { ChevronLeft, ChevronRight, BookOpen, X, Loader2, AlertCircle } from "lucide-react";

// ─── Tafseer book catalogue ───────────────────────────────────────────────────
// Source proxied via /api/tafseer/{id}/{surah}/{ayah} to avoid mixed-content in browsers.

interface TafseerBook {
  id: number;
  nameAr: string;
  authorAr: string;
}

const ARABIC_BOOKS: TafseerBook[] = [
  { id: 1, nameAr: "التفسير الميسّر", authorAr: "نخبة من العلماء" },
  { id: 2, nameAr: "تفسير الجلالين", authorAr: "المحلي والسيوطي" },
  { id: 3, nameAr: "تفسير السعدي", authorAr: "ابن ناصر السعدي" },
  { id: 4, nameAr: "تفسير ابن كثير", authorAr: "إسماعيل بن كثير" },
  { id: 5, nameAr: "تفسير الوسيط", authorAr: "محمد سيد طنطاوي" },
  { id: 6, nameAr: "تفسير البغوي", authorAr: "الحسين بن مسعود البغوي" },
  { id: 7, nameAr: "تفسير القرطبي", authorAr: "ابن أحمد القرطبي" },
  { id: 8, nameAr: "تفسير الطبري", authorAr: "أبو جعفر الطبري" },
];

const DEFAULT_BOOK_ID = 1;
const LS_KEY = "quranpro_tafseer_book_id";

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

interface TafseerResponse {
  tafseer_id: number;
  tafseer_name: string;
  ayah_number: number;
  text: string;
}

interface ActiveTafseer {
  ayahNumber: number;
  bookId: number;
  text: string;
}

// Cache: `${bookId}:${surahId}:${ayahNumber}` → tafseer text
type CacheKey = string;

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
  const cache = useRef<Map<CacheKey, string>>(new Map());
  const [activeTafseer, setActiveTafseer] = useState<ActiveTafseer | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const [selectedId, setSelectedId] = useState<number>(DEFAULT_BOOK_ID);

  useEffect(() => {
    const saved = Number(localStorage.getItem(LS_KEY) ?? DEFAULT_BOOK_ID);
    if (Number.isInteger(saved) && ARABIC_BOOKS.some((b) => b.id === saved)) {
      setSelectedId(saved);
    }
  }, []);

  const selectedBook = ARABIC_BOOKS.find((b) => b.id === selectedId) ?? ARABIC_BOOKS[0];

  const changeBook = (id: number) => {
    setSelectedId(id);
    localStorage.setItem(LS_KEY, String(id));
    // Re-fetch if panel is already open
    if (activeTafseer) fetchTafseer(activeTafseer.ayahNumber, id);
  };

  // ── Page grouping ──────────────────────────────────────────────────────────
  const pages: PageGroup[] = useMemo(() => {
    const map = new Map<number, QpAyah[]>();
    for (const ayah of ayahs) {
      if (!map.has(ayah.page_number)) map.set(ayah.page_number, []);
      map.get(ayah.page_number)!.push(ayah);
    }
    return Array.from(map.entries()).map(([pageNumber, pageAyahs]) => ({ pageNumber, ayahs: pageAyahs }));
  }, [ayahs]);

  const totalPages = pages.length;

  const currentIndex = useMemo(() => {
    const raw = searchParams.get("page");
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 1 && parsed <= totalPages) return parsed - 1;
    return 0;
  }, [searchParams, totalPages]);

  const currentPage = pages[currentIndex];
  const savedPageForCurrentSurah = savedMarker?.surahId === surahId ? savedMarker.pageIndex : null;
  const isMarkerDirty = hasTouchedPage && savedPageForCurrentSurah !== currentIndex;

  // ── Effects ────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isMarkerDirty) return;
    const fn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", fn);
    return () => window.removeEventListener("beforeunload", fn);
  }, [isMarkerDirty]);

  useEffect(() => {
    if (searchParams.get("page")) return;
    const progress = readMushafProgress();
    if (!progress || progress.surahId !== surahId) return;
    if (progress.pageIndex < 0 || progress.pageIndex >= totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(progress.pageIndex + 1));
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }, [pathname, router, searchParams, surahId, totalPages]);

  useEffect(() => {
    if (!activeTafseer) return;
    const fn = (e: KeyboardEvent) => { if (e.key === "Escape") setActiveTafseer(null); };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [activeTafseer]);

  useEffect(() => {
    document.body.style.overflow = activeTafseer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [activeTafseer]);

  // ── Fetch tafseer ─────────────────────────────────────────────────────────
  const fetchTafseer = useCallback(async (ayahNumber: number, bookId: number) => {
    const cacheKey: CacheKey = `${bookId}:${surahId}:${ayahNumber}`;
    setError(null);

    // Show open state immediately
    setActiveTafseer({ ayahNumber, bookId, text: "" });

    // Cache hit
    const cached = cache.current.get(cacheKey);
    if (cached !== undefined) {
      setActiveTafseer({ ayahNumber, bookId, text: cached });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/tafseer/${bookId}/${surahId}/${ayahNumber}`);
      if (!res.ok) {
        setError(isRtl ? "تعذّر تحميل التفسير. تحقق من اتصالك." : "Failed to load tafseer.");
        return;
      }

      const data: TafseerResponse = await res.json();
      cache.current.set(cacheKey, data.text);
      setActiveTafseer({ ayahNumber, bookId, text: data.text });
    } catch {
      setError(isRtl ? "تعذّر تحميل التفسير. تحقق من اتصالك." : "Failed to load tafseer.");
    } finally {
      setLoading(false);
    }
  }, [surahId, isRtl]);

  const openTafseer = useCallback((ayahNumber: number) => {
    fetchTafseer(ayahNumber, selectedId);
  }, [fetchTafseer, selectedId]);

  // ── Navigation ────────────────────────────────────────────────────────────
  const saveCurrentMarker = () => {
    const marker: MushafProgress = { surahId, pageIndex: currentIndex, globalPage: currentPage.pageNumber, updatedAt: Date.now() };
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
    if (currentIndex > 0) goToPage(currentIndex - 1);
    else if (prevSurahId) router.push(`/${appLocale}/mushaf/${prevSurahId}?page=1`);
  };

  const goNext = () => {
    if (currentIndex < totalPages - 1) goToPage(currentIndex + 1);
    else if (nextSurahId) router.push(`/${appLocale}/mushaf/${nextSurahId}?page=1`);
  };

  if (!currentPage) return null;

  const isFirstPage = currentIndex === 0;
  const isLastPage = currentIndex === totalPages - 1;
  const savedPageIndex = savedPageForCurrentSurah;
  const hasSavedMarker = typeof savedPageIndex === "number";
  const canJumpToSaved = hasSavedMarker && savedPageIndex !== currentIndex;

  const jumpToSavedMarker = () => {
    if (typeof savedPageIndex !== "number") return;
    goToPage(savedPageIndex);
  };

  return (
    <>
      <div className="space-y-6" dir="rtl">
        {/* ── Page card ── */}
        <div className="overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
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
                <AyahFragment key={ayah.id} ayah={ayah} onPress={openTafseer} />
              ))}
            </div>
          </div>
        </div>

        {/* ── Pagination ── */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs font-bold text-slate-500 dark:text-slate-300">
              {isRtl
                ? hasSavedMarker
                  ? `المحفوظ: صفحة ${savedPageIndex + 1}${isMarkerDirty ? " • الحالي غير محفوظ" : ""}`
                  : "لا توجد علامة محفوظة بعد"
                : hasSavedMarker
                  ? `Saved marker: Page ${savedPageIndex + 1}${isMarkerDirty ? " • current page unsaved" : ""}`
                  : "No saved marker yet"}
            </p>

            <div className="flex items-center gap-2">
              {canJumpToSaved && (
                <button
                  type="button"
                  onClick={jumpToSavedMarker}
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-300 dark:hover:bg-emerald-900/30"
                >
                  {isRtl ? "إكمال القراءة" : "Continue reading"}
                </button>
              )}

              <button
                type="button"
                onClick={saveCurrentMarker}
                className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-black text-white transition-colors hover:bg-emerald-700"
              >
                {isRtl ? "حفظ" : "Save"}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2" dir="ltr">
            <button onClick={goPrev} disabled={isFirstPage && !prevSurahId}
              className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-emerald-400 hover:text-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 sm:px-5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <ChevronLeft size={16} className="shrink-0" />
              <span className="hidden sm:inline">
                {isFirstPage && prevSurahId ? (isRtl ? "السابقة" : "Prev Surah") : (isRtl ? "السابقة" : "Prev")}
              </span>
            </button>

            {totalPages > 1 && (
              <>
                <div className="flex sm:hidden">
                  <label className="relative flex cursor-pointer items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 font-black shadow-sm dark:border-slate-700 dark:bg-slate-900"
                    style={{ fontFamily: "sans-serif", fontSize: "0.875rem" }}>
                    <span className="text-emerald-600 dark:text-emerald-400">{currentIndex + 1}</span>
                    <span className="text-slate-300 dark:text-slate-600">/</span>
                    <span className="text-slate-700 dark:text-slate-200">{totalPages}</span>
                    <select value={currentIndex} onChange={(e) => goToPage(Number(e.target.value))} className="absolute inset-0 cursor-pointer opacity-0">
                      {pages.map((pg, i) => (
                        <option key={i} value={i}>{isRtl ? `صفحة ${pg.pageNumber}` : `Page ${pg.pageNumber}`} ({i + 1}/{totalPages})</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="hidden items-center gap-1.5 sm:flex" style={{ fontFamily: "sans-serif" }}>
                  {buildPaginationItems(currentIndex, totalPages).map((item, i) =>
                    item === "…" ? (
                      <span key={`e-${i}`} className="w-8 select-none text-center text-sm text-slate-400 dark:text-slate-600">···</span>
                    ) : (
                      <button key={item} onClick={() => goToPage(item as number)}
                        className={`h-9 min-w-[2.25rem] rounded-xl px-1 text-xs font-black transition-all duration-200 ${currentIndex === item
                          ? "scale-110 bg-emerald-600 text-white shadow-md shadow-emerald-900/20"
                          : "bg-slate-100 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-emerald-900/30 dark:hover:text-emerald-400"}`}>
                        {(item as number) + 1}
                      </button>
                    )
                  )}
                </div>
              </>
            )}

            <button onClick={goNext} disabled={isLastPage && !nextSurahId}
              className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-emerald-400 hover:text-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 sm:px-5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
              <span className="hidden sm:inline">
                {isLastPage && nextSurahId ? (isRtl ? "التالية" : "Next Surah") : (isRtl ? "التالية" : "Next")}
              </span>
              <ChevronRight size={16} className="shrink-0" />
            </button>
          </div>
        </div>
      </div>

      <div
        onClick={() => setActiveTafseer(null)}
        className={`fixed inset-0 z-[110] bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${activeTafseer ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
        aria-hidden="true"
      />

      {/* ── Tafseer Bottom Sheet  */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="تفسير الآية"
        className={`fixed bottom-0 left-0 right-0 z-[120] transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${activeTafseer ? "translate-y-0" : "translate-y-full"
          }`}
        style={{ willChange: "transform" }}
      >
        {/* Drag pill */}
        <div className="flex justify-center pt-3 pb-1 bg-white dark:bg-slate-900 rounded-t-[32px] border-t border-x border-slate-200/70 dark:border-slate-700/70">
          <div className="h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" />
        </div>

        <div
          className="bg-white dark:bg-slate-900 border-x border-b border-slate-200/70 dark:border-slate-700/70 overflow-hidden flex flex-col"
          style={{ maxHeight: "82svh" }}
        >
          {/* ── Header ── */}
          <div className="shrink-0 bg-white/98 dark:bg-slate-900/98 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800">

            {/* Top row: ayah badge + label + close */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white font-black shadow-lg shadow-emerald-900/25"
                  style={{ fontFamily: "sans-serif", fontSize: "0.8rem" }}
                >
                  {activeTafseer?.ayahNumber}
                </div>
                <span
                  className="text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400"
                  style={{ fontFamily: "sans-serif" }}
                >
                  تفسير الآية
                </span>
              </div>
              <button
                onClick={() => setActiveTafseer(null)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-90 transition-all touch-manipulation"
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>

            {/* Always-visible book chips */}
            <div className="px-4 pb-4">
              <p
                className="mb-2 text-[9px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-600"
                style={{ fontFamily: "sans-serif" }}
                dir="rtl"
              >
                اختر كتاب التفسير
              </p>
              <div
                className="flex gap-2 overflow-x-auto pb-1"
                style={{ scrollbarWidth: "none", WebkitOverflowScrolling: "touch" }}
              >
                {ARABIC_BOOKS.map((book) => {
                  const isActive = book.id === selectedId;
                  return (
                    <button
                      key={book.id}
                      onClick={() => changeBook(book.id)}
                      className={[
                        "shrink-0 flex flex-col items-end gap-0.5 rounded-2xl border px-3.5 py-2.5 text-right touch-manipulation transition-all duration-200",
                        isActive
                          ? "border-emerald-500 bg-emerald-600 shadow-md shadow-emerald-900/20"
                          : "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/60 hover:border-emerald-400 dark:hover:border-emerald-600/60",
                      ].join(" ")}
                      dir="rtl"
                    >
                      <span
                        className={`text-[12px] font-black whitespace-nowrap ${isActive ? "text-white" : "text-slate-700 dark:text-slate-200"
                          }`}
                        style={{ fontFamily: "sans-serif" }}
                      >
                        {book.nameAr}
                      </span>
                      <span
                        className={`text-[10px] whitespace-nowrap ${isActive ? "text-emerald-100" : "text-slate-400 dark:text-slate-500"
                          }`}
                        style={{ fontFamily: "sans-serif" }}
                      >
                        {book.authorAr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ── Body ── */}
          <div
            className="overflow-y-auto overscroll-contain flex-1 px-5 pb-12 pt-6"
            style={{ WebkitOverflowScrolling: "touch" }}
          >
            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center justify-center gap-3 py-16 text-emerald-600 dark:text-emerald-400">
                <Loader2 size={28} className="animate-spin" />
                <p className="text-sm font-bold" style={{ fontFamily: "sans-serif" }}>
                  جارٍ تحميل التفسير…
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-100 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30 p-6 text-center">
                <AlertCircle size={26} className="text-red-500" />
                <p className="text-sm font-bold text-red-700 dark:text-red-400" dir="rtl">{error}</p>
              </div>
            )}

            {/* Tafseer text */}
            {!loading && !error && activeTafseer?.text && (
              <div dir="rtl" className="space-y-4">
                {/* Book label badge */}
                <div className="flex items-center gap-2 justify-end">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 dark:border-emerald-800/60 dark:bg-emerald-900/20 px-3 py-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400"
                    style={{ fontFamily: "sans-serif" }}
                  >
                    {selectedBook.nameAr}
                    <span className="text-emerald-300 dark:text-emerald-700">·</span>
                    {selectedBook.authorAr}
                  </span>
                </div>

                {/* Main tafseer text */}
                <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/60 px-5 py-5">
                  <p
                    className="text-slate-800 dark:text-slate-200 leading-loose"
                    style={{
                      fontFamily: "'Scheherazade New', 'Amiri', serif",
                      fontSize: "1.2rem",
                      lineHeight: "2.6",
                    }}
                  >
                    {activeTafseer.text}
                  </p>
                </div>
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
  if (total <= 7) return Array.from({ length: total }, (_, i) => i);
  const items: (number | "…")[] = [];
  const add = (s: number, e: number) => { for (let i = s; i <= e; i++) items.push(i); };
  items.push(0);
  const ws = Math.max(1, current - 1);
  const we = Math.min(total - 2, current + 1);
  if (ws > 1) items.push("…");
  add(ws, we);
  if (we < total - 2) items.push("…");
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
      <span className="transition-colors duration-200">{ayah.text}</span>
      <button
        type="button"
        onClick={() => onPress(ayah.number)}
        aria-label={`تفسير الآية ${ayah.number}`}
        className={[
          "mx-2 inline-flex min-w-[2.1rem] h-8 shrink-0 items-center justify-center rounded-xl align-middle px-1",
          "border border-emerald-200 bg-white text-emerald-700 dark:border-emerald-800/60 dark:bg-slate-900 dark:text-emerald-400",
          "cursor-pointer select-none touch-manipulation",
          "transition-all duration-200 ease-out",
          "hover:bg-emerald-600 hover:border-emerald-600 hover:text-white hover:scale-105 hover:shadow-md hover:shadow-emerald-900/20",
          "active:scale-90",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
        ].join(" ")}
        style={{ fontSize: "0.68rem", fontWeight: 900, lineHeight: 1, verticalAlign: "middle", fontFamily: "sans-serif" }}
      >
        {ayah.number}
      </button>{" "}
    </span>
  );
}