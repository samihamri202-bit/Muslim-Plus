import type { Metadata } from 'next';
import { getHadithChapters } from '@/lib/api';
import { HADITH_BOOK_MAPPING, HADITH_BOOK_ENGLISH_NAMES } from '@/lib/hadithBooks';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; bookSlug: string; chapterNumber: string }>;
}): Promise<Metadata> {
  const { locale, bookSlug, chapterNumber } = await params;
  const chapters = await getHadithChapters(bookSlug);
  const chapter = chapters.find((item) => item.chapterNumber === chapterNumber);
  const arabicBook = HADITH_BOOK_MAPPING[bookSlug]?.nameAr || bookSlug.replace(/-/g, ' ');
  const englishBook = HADITH_BOOK_ENGLISH_NAMES[bookSlug] || bookSlug.replace(/-/g, ' ');
  const chapterName = locale === 'ar' ? chapter?.chapterArabic || `الفصل ${chapterNumber}` : chapter?.chapterEnglish || `Chapter ${chapterNumber}`;

  return createLocalizedMetadata({
    locale,
    pathname: `/hadith/${bookSlug}/${chapterNumber}`,
    title: localeTitle(locale, `${arabicBook} — ${chapterName}`, `${englishBook} — ${chapterName}`),
    description: localeTitle(
      locale,
      `تصفح ${chapterName} من ${arabicBook} وابدأ القراءة مباشرة.`,
      `Read ${chapterName} from ${englishBook}.`
    ),
    keywords: ['hadith', englishBook, arabicBook, chapterName],
  });
}

export default function HadithChapterLayout({ children }: { children: React.ReactNode }) {
  return children;
}

