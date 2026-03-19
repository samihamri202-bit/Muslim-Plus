import { getHadithBooks } from "@/lib/api";
import { Link } from "@/i18n/routing";
import { BookOpen, User, List } from "lucide-react";

// Mapping for Arabic translations since the API only returns English
export const BOOK_MAPPING: Record<string, { nameAr: string; writerAr: string }> = {
  "sahih-bukhari": { nameAr: "صحيح البخاري", writerAr: "الإمام البخاري" },
  "sahih-muslim": { nameAr: "صحيح مسلم", writerAr: "الإمام مسلم" },
  "al-tirmidhi": { nameAr: "جامع الترمذي", writerAr: "الإمام الترمذي" },
  "abu-dawood": { nameAr: "سنن أبي داود", writerAr: "الإمام أبو داود" },
  "ibn-e-majah": { nameAr: "سنن ابن ماجه", writerAr: "الإمام ابن ماجه" },
  "sunan-nasai": { nameAr: "سنن النسائي", writerAr: "الإمام النسائي" },
  "mishkat": { nameAr: "مشكاة المصابيح", writerAr: "الخطيب التبريزي" },
  "musnad-ahmad": { nameAr: "مسند أحمد", writerAr: "الإمام أحمد بن حنبل" },
  "al-silsila-sahiha": { nameAr: "السلسلة الصحيحة", writerAr: "العلامة الألباني" },
};

export default async function HadithPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const books = await getHadithBooks();
  const isRtl = locale === 'ar';

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="mb-12 text-center">
        <h1 className="text-4xl font-black text-slate-900 dark:text-slate-100 mb-4 tracking-tight">
          {isRtl ? 'الأحاديث النبوية' : 'Prophetic Hadiths'}
        </h1>
        <p className="text-slate-500 dark:text-slate-300 font-medium max-w-2xl mx-auto leading-relaxed">
          {isRtl
            ? 'تصفح كتب الحديث الشريف واستمتع بقراءة السيرة النبوية العطرة من المصادر الموثوقة'
            : 'Explore the authentic collections of Hadith and enrich your knowledge of the Prophetic tradition.'}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {books.map((book) => {
          // Get translated names or fallback to API data
          const translation = BOOK_MAPPING[book.bookSlug];
          const displayName = isRtl && translation ? translation.nameAr : book.bookName;
          const displayWriter = isRtl && translation ? translation.writerAr : book.writerName;

          return (
            <Link
              key={book.id}
              href={`/hadith/${book.bookSlug}`}
              className="group bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-[32px] p-8 hover:shadow-xl hover:border-emerald-200 dark:hover:border-emerald-600/60 transition-all duration-500 relative overflow-hidden flex flex-col h-full"
            >
              {/* Background Decoration */}
              <div className={`absolute top-0 ${isRtl ? 'left-0' : 'right-0'} p-6 opacity-5 group-hover:opacity-10 transition-opacity`}>
                <BookOpen size={120} />
              </div>

              <div className="relative z-10 flex flex-col h-full">
                <div className="h-14 w-14 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-300 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-500 shadow-sm shadow-emerald-100 dark:shadow-none">
                  <BookOpen size={28} />
                </div>

                <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mb-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                  {displayName}
                </h2>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-300 text-sm font-bold">
                    <User size={14} className="text-emerald-500" />
                    <span>{displayWriter}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.15em]">
                    <List size={14} />
                    <span>
                      {book.hadiths_count} {isRtl ? 'حديث' : 'Hadiths'}
                    </span>
                  </div>
                </div>

                <div className="mt-auto flex items-center text-emerald-600 font-black text-sm gap-2">
                  <span>{isRtl ? 'تصفح الكتاب' : 'Browse Book'}</span>
                  <span className={`transition-transform group-hover:translate-x-${isRtl ? '-1' : '1'} ${isRtl ? 'rotate-180' : ''}`}>
                    →
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}