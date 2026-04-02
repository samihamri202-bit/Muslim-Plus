import type { Metadata } from 'next';
import { getReciterById, getSurahs } from '@/lib/api';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string; surahId: string }>;
}): Promise<Metadata> {
  const { locale, id, surahId } = await params;

  const [reciter, surahs] = await Promise.all([
    getReciterById(id, locale),
    getSurahs(locale),
  ]);

  const surah = surahs.find((item) => item.id.toString() === surahId);
  const reciterName = reciter?.name || id;
  const surahName = surah?.name || `Surah ${surahId}`;

  return createLocalizedMetadata({
    locale,
    pathname: `/reciters/${id}/${surahId}`,
    title: localeTitle(locale, `${surahName} — ${reciterName}`, `${surahName} — ${reciterName}`),
    description: localeTitle(
      locale,
      `استمع إلى سورة ${surahName} بصوت ${reciterName}.`,
      `Listen to Surah ${surahName} recited by ${reciterName}.`
    ),
    keywords: ['quran recitation', reciterName, surahName],
  });
}

export default function ReciterSurahLayout({ children }: { children: React.ReactNode }) {
  return children;
}

