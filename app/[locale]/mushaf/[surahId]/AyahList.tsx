"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useLocale } from "next-intl";
import { QpAyah } from "@/lib/quranpedia";
import { MushafProgress, readMushafProgress, saveMushafProgress } from "@/lib/mushafProgress";
import { ChevronLeft, ChevronRight, BookOpen } from "lucide-react";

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

export default function AyahList({ ayahs, surahId, locale, prevSurahId, nextSurahId }: Props) {
  const isRtl = locale === "ar";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const appLocale = useLocale();
  const [savedMarker, setSavedMarker] = useState<MushafProgress | null>(() => readMushafProgress());
  const [hasTouchedPage, setHasTouchedPage] = useState(false);

  // Group ayahs by page_number, preserving document order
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


  useEffect(() => {
    if (!isMarkerDirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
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

  const saveCurrentMarker = () => {
    const marker: MushafProgress = {
      surahId,
      pageIndex: currentIndex,
      updatedAt: Date.now(),
    };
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
          {/* Changed <p> to <div> to avoid hydration mismatch risks */}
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
  );
}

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

// ─── Simplified Fragment ──────────────────────────────────────────────────────

interface AyahFragmentProps {
  ayah: QpAyah;
}

function AyahFragment({ ayah }: AyahFragmentProps) {
  return (
    <span>
      <span className="transition-colors duration-200">
        {ayah.text}
      </span>

      {/* Static ayah number badge - kept the nice UI but removed the button logic */}
      <span
        className="mx-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 align-middle text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400"
        style={{ fontSize: "0.65rem", fontWeight: 900, lineHeight: 1, verticalAlign: "middle", fontFamily: "sans-serif" }}
      >
        {ayah.number}
      </span>{" "}
    </span>
  );
}