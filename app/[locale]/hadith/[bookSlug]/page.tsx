import { getHadithChapters } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';
import { HADITH_BOOK_ENGLISH_NAMES, HADITH_BOOK_MAPPING } from '@/lib/hadithBooks';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ bookSlug: string; locale: string }>;
}): Promise<Metadata> {
  const { bookSlug, locale } = await params;
  const englishName = HADITH_BOOK_ENGLISH_NAMES[bookSlug] || bookSlug.replace(/-/g, ' ');
  const arabicName = HADITH_BOOK_MAPPING[bookSlug]?.nameAr || englishName;

  return createLocalizedMetadata({
    locale,
    pathname: `/hadith/${bookSlug}`,
    title: localeTitle(locale, arabicName, `${englishName} | Hadith`),
    description: localeTitle(
      locale,
      `استعرض فصول ${arabicName} وتصفح الأبواب المرتبطة به بسهولة.`,
      `Browse the chapters of ${englishName} and explore the hadith collection.`
    ),
    keywords: ['hadith chapters', englishName, arabicName],
  });
}

export default async function BookChaptersPage({
  params,
}: {
  params: Promise<{ bookSlug: string; locale: string }>;
}) {
  const { bookSlug, locale } = await params;
  const chapters = await getHadithChapters(bookSlug);
  const isRtl = locale === "ar";

  return (
    <div className="max-w-6xl mx-auto px-6 py-12" dir={isRtl ? "rtl" : "ltr"}>

      {/* Header Section */}
      <div className={`flex flex-col md:flex-row items-center justify-between gap-8 mb-16`}>
        <Link
          href="/hadith"
          className="group flex items-center gap-3 px-6 py-3 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-500 hover:shadow-lg hover:shadow-emerald-500/10 transition-all active:scale-95"
        >
          {isRtl ? <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /> : <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />}
          <span className="text-sm font-black uppercase tracking-widest">
            {isRtl ? "قائمة الكتب" : "Back to Books"}
          </span>
        </Link>

        <div className="text-center">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 mb-4 shadow-sm">
            <BookOpen size={24} />
          </div>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-100 uppercase tracking-tighter mb-2">
            {isRtl ? "فصول الكتاب" : "Book Chapters"}
          </h1>
          <p className="text-emerald-600 dark:text-emerald-300 font-black uppercase text-xs tracking-[0.3em] bg-emerald-50 dark:bg-emerald-900/30 px-4 py-1 rounded-full inline-block">
            {isRtl ? (HADITH_BOOK_MAPPING[bookSlug]?.nameAr || bookSlug.replace('-', ' ')) : bookSlug.replace('-', ' ')}
          </p>
        </div>

        {/* Desktop Spacer to keep title centered */}
        <div className="hidden md:block w-[160px]"></div>
      </div>

      {/* Chapters Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {chapters.map((chapter) => (
          <Link
            key={chapter.id}
            href={`/hadith/${bookSlug}/${chapter.chapterNumber}`}
            className={`group flex items-center justify-between p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-[24px] hover:border-emerald-500 dark:hover:border-emerald-600/60 hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300 ${isRtl ? 'flex-row-reverse text-right' : 'text-left'}`}
          >
            <div className={`flex items-center gap-5 ${isRtl ? 'flex-row-reverse' : ''}`}>
              <div className="relative">
                <div className="h-12 w-12 shrink-0 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-sm font-black text-slate-400 dark:text-slate-300 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500">
                  {chapter.chapterNumber}
                </div>
                {/* Decorative dot */}
                <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity border-2 border-white dark:border-slate-900"></div>
              </div>

              <span className="font-bold text-slate-700 dark:text-slate-200 text-base md:text-lg leading-tight group-hover:text-slate-900 dark:group-hover:text-slate-100 transition-colors">
                {isRtl ? chapter.chapterArabic : chapter.chapterEnglish}
              </span>
            </div>

            <div className={`h-10 w-10 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-500 transition-all duration-500 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-900/30 group-hover:text-emerald-500 ${isRtl ? 'rotate-180' : ''}`}>
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      {/* Empty State if no chapters */}
      {chapters.length === 0 && (
        <div className="text-center py-20 bg-slate-50 dark:bg-slate-900 rounded-[40px] border-2 border-dashed border-slate-200 dark:border-slate-700">
          <p className="text-slate-400 dark:text-slate-500 font-bold">{isRtl ? "لا توجد فصول متاحة حالياً" : "No chapters available yet"}</p>
        </div>
      )}
    </div>
  );
}