import type { Metadata } from 'next';
import { getReciterById } from '@/lib/api';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const reciter = await getReciterById(id, locale);
  const name = reciter?.name || id;

  return createLocalizedMetadata({
    locale,
    pathname: `/reciters/${id}`,
    title: localeTitle(locale, name, `${name} | Reciter`),
    description: localeTitle(
      locale,
      reciter
        ? `صفحة القارئ ${name} مع الروايات والسور المتاحة للاستماع.`
        : `صفحة القارئ رقم ${id} مع الروايات والسور المتاحة للاستماع.`,
      reciter
        ? `Explore reciter ${name} with available narrations and surahs.`
        : `Explore reciter ${id} with available narrations and surahs.`
    ),
    keywords: ['quran reciter', name, 'quran audio'],
  });
}

export default function ReciterDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}

