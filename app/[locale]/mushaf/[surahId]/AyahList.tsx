"use client";

import { useState, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { getAyahTranslation, QpAyah } from "@/lib/quranpedia";
import { Languages, Loader2, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
  ayahs: QpAyah[];
  surahId: number;
  locale: string;
  prevSurahId: number | null;
  nextSurahId: number | null;
}

interface TranslationState {
  status: "loading" | "done" | "error";
  text: string;
}

interface PageGroup {
  pageNumber: number;
  ayahs: QpAyah[];
}


export default function AyahList({ ayahs, surahId, locale, prevSurahId, nextSurahId }: Props) {
  const isRtl = locale === "ar";
  const router = useRouter();
  const appLocale = useLocale();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [translations, setTranslations] = useState<Record<number, TranslationState>>({});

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
  const currentPage = pages[currentIndex];

  const goToPage = (index: number) => {
    setCurrentIndex(index);
    setTranslations({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      goToPage(currentIndex - 1);
    } else if (prevSurahId) {
      router.push(`/${appLocale}/mushaf/${prevSurahId}`);
    }
  };

  const goNext = () => {
    if (currentIndex < totalPages - 1) {
      goToPage(currentIndex + 1);
    } else if (nextSurahId) {
      router.push(`/${appLocale}/mushaf/${nextSurahId}`);
    }
  };

  const toggleTranslation = useCallback(
    async (ayah: QpAyah) => {
      if (translations[ayah.number]?.status === "done") {
        setTranslations((prev) => {
          const next = { ...prev };
          delete next[ayah.number];
          return next;
        });
        return;
      }
      setTranslations((prev) => ({
        ...prev,
        [ayah.number]: { status: "loading", text: "" },
      }));
      try {
        const text = await getAyahTranslation(surahId, ayah.number);
        setTranslations((prev) => ({
          ...prev,
          [ayah.number]: { status: "done", text },
        }));
      } catch {
        setTranslations((prev) => ({
          ...prev,
          [ayah.number]: { status: "error", text: "" },
        }));
      }
    },
    [translations, surahId]
  );

  if (!currentPage) return null;

  const isFirstPage = currentIndex === 0;
  const isLastPage = currentIndex === totalPages - 1;

  return (
    <div className="space-y-6" dir="rtl">

      {/* ── Page card ── */}
      <div className="rounded-[28px] border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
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
        <div className="px-6 sm:px-10 py-10">
          <p
            className="text-[1rem] sm:text-[1.55rem] text-slate-900 dark:text-slate-100 select-text"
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
                translation={translations[ayah.number]}
                onToggle={() => toggleTranslation(ayah)}
                isRtl={isRtl}
              />
            ))}
          </p>
        </div>
      </div>

      {/* ── Pagination ── */}
      <div className="flex items-center justify-between gap-2" dir="ltr">

        {/* Prev */}
        <button
          onClick={goPrev}
          disabled={isFirstPage && !prevSurahId}
          className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 sm:px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-emerald-400 hover:text-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <ChevronLeft size={16} className="shrink-0" />
          <span className="hidden sm:inline">
            {isFirstPage && prevSurahId ? (isRtl ? "السورة السابقة" : "Prev Surah") : (isRtl ? "السابقة" : "Prev")}
          </span>
        </button>

        {totalPages > 1 && (
          <>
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

            <div className="hidden sm:flex items-center gap-1.5" style={{ fontFamily: "sans-serif" }}>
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
          className="flex shrink-0 items-center gap-1.5 rounded-2xl border border-slate-200 bg-white px-3 sm:px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition-all hover:border-emerald-400 hover:text-emerald-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-25 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <span className="hidden sm:inline">
            {isLastPage && nextSurahId ? (isRtl ? "السورة التالية" : "Next Surah") : (isRtl ? "التالية" : "Next")}
          </span>
          <ChevronRight size={16} className="shrink-0" />
        </button>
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

  // First page
  items.push(0);

  const windowStart = Math.max(1, current - 1);
  const windowEnd = Math.min(total - 2, current + 1);

  if (windowStart > 1) items.push("…");
  addRange(windowStart, windowEnd);
  if (windowEnd < total - 2) items.push("…");

  // Last page
  items.push(total - 1);

  return items;
}


interface AyahFragmentProps {
  ayah: QpAyah;
  translation: TranslationState | undefined;
  onToggle: () => void;
  isRtl: boolean;
}

function AyahFragment({ ayah, translation, onToggle, isRtl }: AyahFragmentProps) {
  const isActive = !!translation;

  return (
    <>
      <span>
        <span className={`transition-colors duration-200 ${isActive ? "text-emerald-700 dark:text-emerald-400" : ""}`}>
          {ayah.text}
        </span>

        {/* Clickable ayah number badge */}
        <button
          onClick={onToggle}
          title={isRtl ? "عرض الترجمة" : "Show translation"}
          className={`
            mx-2 inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center
            rounded-full align-middle transition-all duration-200
            ${isActive
              ? "bg-emerald-600 text-white shadow-md shadow-emerald-900/20"
              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-500 hover:text-white dark:bg-emerald-900/30 dark:text-emerald-400 dark:hover:bg-emerald-500 dark:hover:text-white"
            }
          `}
          style={{ fontSize: "0.65rem", fontWeight: 900, lineHeight: 1, verticalAlign: "middle", fontFamily: "sans-serif" }}
        >
          {translation?.status === "loading"
            ? <Loader2 size={10} className="animate-spin" />
            : ayah.number
          }
        </button>{" "}
      </span>

      {/* Translation block */}
      {translation?.status === "done" && translation.text && (
        <span
          dir="ltr"
          className="block my-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-5 py-4 dark:border-emerald-900/40 dark:bg-emerald-900/10"
          style={{ fontFamily: "sans-serif", fontSize: "0.875rem", lineHeight: "1.8", textAlign: "left" }}
        >
          <span className="mb-1.5 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            <Languages size={10} />
            {ayah.number} · Saheeh International
          </span>
          <span className="block font-medium text-slate-700 dark:text-slate-300">
            {translation.text}
          </span>
        </span>
      )}

      {translation?.status === "error" && (
        <span
          className="block my-2 rounded-xl bg-red-50 px-4 py-2 dark:bg-red-900/20 dark:text-red-400"
          style={{ fontFamily: "sans-serif", fontSize: "0.75rem", color: "rgb(239 68 68)" }}
        >
          {isRtl ? "فشل تحميل الترجمة" : "Failed to load translation"}
        </span>
      )}
    </>
  );
}
