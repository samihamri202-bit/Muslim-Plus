import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; bookSlug?: string; chapterNumber?: string }>;
}): Promise<Metadata> {
  const { locale, bookSlug, chapterNumber } = await params;
  const pathname = bookSlug
    ? `/hadith/${bookSlug}${chapterNumber ? `/${chapterNumber}` : ''}`
    : '/hadith';

  return createLocalizedMetadata({
    locale,
    pathname,
    title: bookSlug
      ? localeTitle(locale, `${bookSlug.replace(/-/g, ' ')}`, `${bookSlug.replace(/-/g, ' ')} | Hadith`)
      : localeTitle(locale, 'كتب الحديث الشريف', 'Hadith Collections'),
    description: localeTitle(
      locale,
      bookSlug
        ? `تصفح ${bookSlug.replace(/-/g, ' ')}${chapterNumber ? ` - الفصل ${chapterNumber}` : ''} بسهولة.`
        : 'تصفح كتب الحديث الشريف والفصول والأبواب ضمن واجهة سهلة القراءة والبحث.',
      bookSlug
        ? `Browse ${bookSlug.replace(/-/g, ' ')}${chapterNumber ? ` - chapter ${chapterNumber}` : ''}.`
        : 'Browse authentic hadith collections, chapters, and books with an easy reading experience.'
    ),
    keywords: ['hadith', 'sahih bukhari', 'sahih muslim', 'كتب الحديث'],
  });
}

export default function HadithLayout({ children }: { children: React.ReactNode }) {
  return children;
}

