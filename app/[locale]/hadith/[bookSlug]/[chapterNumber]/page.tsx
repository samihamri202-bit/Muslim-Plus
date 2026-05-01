"use client";

import { useState, useEffect, useCallback, useMemo, use } from "react";
import { getHadiths, Hadith } from "@/lib/api";
import { Search, ChevronLeft, ChevronRight, Loader2, Copy, Check, ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Link } from "@/i18n/routing"; // Ensure Link is imported from your i18n config
import { HADITH_BOOK_MAPPING } from '@/lib/hadithBooks';
import { removeTashkeel } from "@/lib/arabicSearch";
interface PageProps {
  params: Promise<{ bookSlug: string; chapterNumber: string; locale: string }>;
}

export default function HadithListPage({ params }: PageProps) {
  const { bookSlug, chapterNumber, locale } = use(params);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialPage = Number(searchParams.get("page")) || 1;
  const initialQuery = searchParams.get("q") || "";

  const [hadiths, setHadiths] = useState<Hadith[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(initialPage);
  const [lastPage, setLastPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});

  const isRtl = locale === 'ar';

  const normalizeHadithSearch = (text: string) =>
    removeTashkeel(text)
      .replace(/[إأآ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();

  const updateUrl = useCallback((newPage: number, newQuery: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", newPage.toString());
    if (newQuery) params.set("q", newQuery);
    else params.delete("q");

    // Avoid pushing the same URL repeatedly which can cause a navigation/render loop
    const nextQuery = params.toString();
    const currentQuery = searchParams.toString();
    if (nextQuery === currentQuery) return;

    router.push(`${pathname}?${nextQuery}`, { scroll: false });
  }, [pathname, router, searchParams]);

  const fetchContent = useCallback(async (targetPage = page, targetQuery = searchQuery) => {
    setLoading(true);
    const result = await getHadiths(bookSlug, chapterNumber, targetPage, targetQuery, locale);
    setHadiths(result.data);
    setLastPage(result.last_page);
    setLoading(false);
  }, [bookSlug, chapterNumber, locale, page, searchQuery]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      fetchContent(page, "");
      updateUrl(page, searchQuery);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [page, fetchContent, updateUrl, searchQuery]);

  const normalizedQuery = useMemo(
    () => normalizeHadithSearch(searchQuery),
    [searchQuery]
  );

  const preparedHadiths = useMemo(
    () =>
      hadiths.map((h) => ({
        ...h,
        searchText: normalizeHadithSearch(
          `${h.hadithArabic} ${h.hadithEnglish} ${h.englishNarrator}`
        ),
      })),
    [hadiths]
  );

  const filteredHadiths = useMemo(() => {
    if (!normalizedQuery) return preparedHadiths;
    return preparedHadiths.filter((h) => h.searchText.includes(normalizedQuery));
  }, [preparedHadiths, normalizedQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);

    fetchContent(1, "");
    updateUrl(1, searchQuery);
  };

  const copyToClipboard = (text: string, id: number) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const toggleExpanded = (id: number) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderDescription = (desc?: string, id?: number) => {
    if (!desc) return null;
    const key = id ?? 0;
    const isExpanded = !!expanded[key];
    const previewLength = 320;

    // preserve newlines
    const content = isExpanded || desc.length <= previewLength ? desc : desc.slice(0, previewLength).trim() + '...';

    return (
      <div className="mt-4 text-slate-500 dark:text-slate-400 leading-relaxed text-sm font-medium">
        <div style={{ whiteSpace: 'pre-wrap' }}>{content}</div>
        {desc.length > previewLength && (
          <button
            onClick={() => toggleExpanded(key)}
            className="mt-2 inline-flex items-center gap-2 text-emerald-600 hover:underline text-sm font-bold"
            aria-expanded={isExpanded}
          >
            {isExpanded ? (
              <>
                {isRtl ? 'عرض أقل' : 'Show less'} <ChevronUp size={14} />
              </>
            ) : (
              <>
                {isRtl ? 'عرض المزيد' : 'Show more'} <ChevronDown size={14} />
              </>
            )}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-10" dir={isRtl ? 'rtl' : 'ltr'}>

      {/* HEADER STYLING - BACK TO BOOK LIST */}
      <div className="z-40 bg-slate-50/80 dark:bg-slate-900/70 backdrop-blur-md py-4 -mx-6 px-6 border-b border-slate-200/50 dark:border-slate-800 mb-8">
        <div className={`flex items-center justify-between gap-4 max-w-4xl mx-auto`}>
          {/* Explicit Link to the book's chapter page */}
          <Link
            href={`/hadith/${bookSlug}`}
            className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-200 dark:hover:border-emerald-600/60 transition-all shadow-sm active:scale-95 shrink-0"
          >
            {isRtl ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            <span className="text-[10px] font-black uppercase tracking-widest">{isRtl ? 'الفصول' : 'Chapters'}</span>
          </Link>

          <div className="flex flex-col items-center overflow-hidden">
            <div className={`flex items-center gap-2 ${isRtl ? 'flex-row-reverse' : ''}`}>
              <BookOpen size={14} className="text-emerald-500 shrink-0" />
              <h1 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-tighter truncate">
                {isRtl ? (HADITH_BOOK_MAPPING[bookSlug]?.nameAr || bookSlug.replace('-', ' ')) : bookSlug.replace('-', ' ')}
              </h1>
            </div>
            <p className="text-slate-400 dark:text-slate-500 font-bold text-[9px] uppercase tracking-[0.2em]">
              {isRtl ? `الفصل ${chapterNumber}` : `Chapter ${chapterNumber}`}
            </p>
          </div>

          <div className="hidden sm:block w-20"></div>
        </div>
      </div>

      {/* Search Section */}
      <form onSubmit={handleSearch} className="relative group max-w-xl mx-auto">
        <div className={`absolute inset-y-0 ${isRtl ? 'right-0 pr-4' : 'left-0 pl-4'} flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors`}>
          <Search size={18} />
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isRtl ? "بحث في الحديث..." : "Search Hadith..."}
          className={`w-full py-3.5 ${isRtl ? 'pr-12 pl-4' : 'pl-12 pr-4'} bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/5 outline-none transition-all font-bold text-sm text-slate-700 dark:text-slate-200 ${isRtl ? 'text-right' : 'text-left'}`}
        />
      </form>

      {loading ? (
        <div className="flex justify-center py-32"><Loader2 className="animate-spin text-emerald-500" size={32} /></div>
      ) : (
        <div className="space-y-6">
          {filteredHadiths.map((h) => (
            <div
              key={h.id}
              className="group relative bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-[32px] p-6 md:p-8 shadow-sm hover:shadow-md transition-all duration-300"
            >
              {/* Metadata Row */}
              <div className={`flex items-center justify-between mb-8 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <div className={`flex items-center gap-3 ${isRtl ? 'flex-row-reverse' : ''}`}>
                  <div className="h-9 w-9 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 flex items-center justify-center text-[10px] font-black">
                    {h.hadithNumber}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${h.status === 'Sahih' ? 'bg-blue-50 text-blue-600' : 'bg-amber-50 text-amber-600'
                    }`}>
                    {h.status}
                  </span>
                </div>

                <button
                  onClick={() => copyToClipboard(isRtl ? h.hadithArabic : h.hadithEnglish, h.id)}
                  className="h-9 w-9 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center hover:text-emerald-600 dark:hover:text-emerald-400 transition-all"
                >
                  {copiedId === h.id ? <Check size={16} className="text-emerald-500" /> : <Copy size={16} />}
                </button>
              </div>

              {/* Body Content */}
              {isRtl ? (
                <div className="px-2">
                  <p className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-200 leading-[1.8] font-arabic text-right">
                    {h.hadithArabic}
                  </p>
                  {renderDescription(h.description, h.id)}
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-emerald-600 text-[10px] font-black uppercase tracking-widest border-l-2 border-emerald-500 pl-3">
                    {h.englishNarrator}
                  </p>
                  <p className="text-slate-700 dark:text-slate-200 leading-relaxed font-medium text-base md:text-lg">
                    &quot;{h.hadithEnglish}&quot;
                  </p>
                  {renderDescription(h.description, h.id)}
                </div>
              )}
            </div>
          ))}

          {/* Pagination */}
          {lastPage > 1 && (
            <div className="flex items-center justify-center gap-3 pt-6">
              <button
                disabled={page === 1}
                onClick={() => { setPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="h-10 w-10 flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 disabled:opacity-20 transition-all shadow-sm"
              >
                {isRtl ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              </button>

              <div className="h-10 px-5 flex items-center justify-center rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-black text-xs">
                {page} / {lastPage}
              </div>

              <button
                disabled={page === lastPage}
                onClick={() => { setPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className="h-10 w-10 flex items-center justify-center rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 disabled:opacity-20 transition-all shadow-sm"
              >
                {isRtl ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}