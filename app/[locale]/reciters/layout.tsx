import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id?: string; surahId?: string }>;
}): Promise<Metadata> {
  const { locale, id, surahId } = await params;
  const pathname = id
    ? `/reciters/${id}${surahId ? `/${surahId}` : ''}`
    : '/reciters';

  return createLocalizedMetadata({
    locale,
    pathname,
    title: id
      ? localeTitle(locale, `القارئ ${id}`, `Reciter ${id}`)
      : localeTitle(locale, 'القراء والمشايخ', 'Reciters & Narrators'),
    description: localeTitle(
      locale,
      id
        ? `صفحة القارئ ${id} مع السور المتاحة والتلاوات المرتبطة به.`
        : 'استكشف قراء القرآن الكريم واستمع إلى التلاوات بجودة عالية عبر أسماء القراء والروايات المتاحة.',
      id
        ? `Reciter ${id} page with available surahs and recitations.`
        : 'Explore Quran reciters and listen to high-quality recitations by narrator and narration.'
    ),
    keywords: ['quran reciters', 'mushaf', 'quran audio', 'قرّاء القرآن'],
  });
}

export default function RecitersLayout({ children }: { children: React.ReactNode }) {
  return children;
}

