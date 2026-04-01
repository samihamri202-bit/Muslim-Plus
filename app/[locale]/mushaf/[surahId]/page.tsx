import { notFound } from "next/navigation";
import { getMushafAyahs, SURAH_LIST, BISMILLAH } from "@/lib/quranpedia";
import { Link } from "@/i18n/routing";
import AyahList from "./AyahList";
import { ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

interface Props {
  params: Promise<{ locale: string; surahId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, surahId } = await params;
  const id = parseInt(surahId, 10);
  const surah = SURAH_LIST.find((s) => s.id === id);
  if (!surah) return {};
  return createLocalizedMetadata({
    locale,
    pathname: `/mushaf/${id}`,
    title: localeTitle(locale, `سورة ${surah.ar}`, `${surah.en} — Mushaf | QuranPro`),
    description: localeTitle(
      locale,
      `اقرأ سورة ${surah.ar} كاملة مع النص القرآني والآيات المرتبة.`,
      `Read Surah ${surah.en} (${surah.ar}) with the full Arabic text and translation.`
    ),
    keywords: ['quran surah', surah.en, surah.ar],
  });
}


export default async function SurahReaderPage({ params }: Props) {
  const { locale, surahId } = await params;
  const id = parseInt(surahId, 10);

  if (isNaN(id) || id < 1 || id > 114) notFound();

  const surah = SURAH_LIST.find((s) => s.id === id)!;
  const isRtl = locale === "ar";
  const hasBismillah = id !== 9; // At-Tawbah has no Bismillah

  // Fetch ayahs server-side
  const ayahs = await getMushafAyahs(id);
  const hasAyahs = ayahs.length > 0;

  const prevSurah = id > 1 ? SURAH_LIST[id - 2] : null;
  const nextSurah = id < 114 ? SURAH_LIST[id] : null;

  return (
    <main className="min-h-screen bg-slate-50 pb-32 dark:bg-slate-950 mt-7">
      <div className=" top-17 z-40 border-b border-slate-200/60 bg-white/90 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          {/* Prev */}
          <Link
            href={prevSurah ? (`/mushaf/${prevSurah.id}` as any) : ("/mushaf" as any)}
            className="group flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-xs transition-all hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <ChevronLeft size={14} className={isRtl ? "rotate-180" : ""} />
            {prevSurah ? (isRtl ? prevSurah.ar : prevSurah.en) : (isRtl ? "الكل" : "All")}
          </Link>

          {/* Center — Surah name */}
          <div className="flex items-center gap-3 text-center">
            <div className="hidden h-7 w-7 items-center justify-center rounded-lg bg-emerald-600/10 text-emerald-600 sm:flex dark:bg-emerald-400/10 dark:text-emerald-400">
              <BookOpen size={14} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-emerald-400">
                {isRtl ? `سورة ${id}` : `Surah ${id}`}
              </p>
              <p className="text-sm font-black text-slate-900 dark:text-slate-100" dir="rtl">
                {surah.ar}
              </p>
            </div>
          </div>

          {/* Next */}
          <Link
            href={nextSurah ? (`/mushaf/${nextSurah.id}` as any) : ("/mushaf" as any)}
            className="group flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-xs transition-all hover:border-emerald-500 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            {nextSurah ? (isRtl ? nextSurah.ar : nextSurah.en) : (isRtl ? "الكل" : "All")}
            <ChevronRight size={14} className={isRtl ? "rotate-180" : ""} />
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6">
        <div className="mb-8 overflow-hidden rounded-[32px] border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="bg-gradient-to-br from-emerald-600 to-teal-600 px-8 py-10 text-center text-white">
            {/* Arabic surah name */}
            <h1 className="mb-1 font-black leading-tight" style={{ fontSize: "2.25rem", fontFamily: "serif" }} dir="rtl">
              سورة {surah.ar}
            </h1>
            {/* English name */}
            <p className="text-base font-bold text-emerald-100">
              {surah.en}
            </p>
            {/* Meta row */}
            <div className="mt-4 flex items-center justify-center gap-3">
              <span className="rounded-full bg-white/20 px-4 py-1 text-xs font-black uppercase tracking-widest text-white backdrop-blur-sm">
                {isRtl ? (surah.type === "Meccan" ? "مكية" : "مدنية") : surah.type}
              </span>
              <span className="h-1 w-1 rounded-full bg-white/40" />
              <span className="rounded-full bg-white/20 px-4 py-1 text-xs font-black uppercase tracking-widest text-white backdrop-blur-sm">
                {surah.ayahs} {isRtl ? surah.ayahs < 11 ? "آيات" : "آية" : "Ayahs"}
              </span>
            </div>
          </div>

          {/* Bismillah */}
          {hasBismillah && (
            <div className="border-t border-slate-100 py-6 text-center dark:border-slate-800">
              <p
                className="text-2xl leading-loose text-slate-800 dark:text-slate-200"
                style={{ fontFamily: "'Scheherazade New', 'KFGQPC Uthmanic Script HAFS', serif", fontSize: "1.75rem" }}
                dir="rtl"
              >
                {BISMILLAH}
              </p>
            </div>
          )}
        </div>

        {hasAyahs ? (
          <AyahList
            ayahs={ayahs}
            surahId={id}
            locale={locale}
            prevSurahId={prevSurah?.id ?? null}
            nextSurahId={nextSurah?.id ?? null}
          />
        ) : (
          <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <p className="text-sm font-bold">
              {isRtl
                ? "تعذر تحميل آيات هذه السورة حاليا. حاول مرة أخرى بعد قليل."
                : "Unable to load this surah right now. Please try again in a moment."}
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
