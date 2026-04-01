import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id?: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;

  return createLocalizedMetadata({
    locale,
    pathname: id ? `/radio/${id}` : '/radio',
    title: id
      ? localeTitle(locale, `إذاعة القرآن ${id}`, `Quran Radio Station ${id}`)
      : localeTitle(locale, 'إذاعات القرآن', 'Quran Radio Stations'),
    description: localeTitle(
      locale,
      id
        ? `استمع إلى بث إذاعة القرآن رقم ${id} مباشرة.`
        : 'استمع إلى إذاعات القرآن الكريم والبث المباشر من القراء والمحطات الإسلامية.',
      id
        ? `Listen to Quran radio station ${id} live.`
        : 'Listen to live Quran radio stations and Islamic recitations.'
    ),
    keywords: ['quran radio', 'live recitation', 'اسلامية', 'إذاعات القرآن'],
  });
}

export default function RadioLayout({ children }: { children: React.ReactNode }) {
  return children;
}

