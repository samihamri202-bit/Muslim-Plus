import { SURAH_LIST } from "@/lib/quranpedia";
import MushafIndexClient from "./MushafIndexClient";
import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;

  return createLocalizedMetadata({
    locale,
    pathname: '/mushaf',
    title: localeTitle(locale, 'المصحف الشريف', 'Mushaf — QuranPro'),
    description: localeTitle(
      locale,
      'اقرأ المصحف الشريف كاملاً برواية حفص مع واجهة مريحة ودعم للقراءتين العربية والإنجليزية.',
      'Read the full Noble Quran in Hafs narration with a clean experience in Arabic and English.'
    ),
    keywords: ['quran', 'mushaf', 'quran reader', 'المصحف'],
  });
}

export default function MushafIndexPage() {
  return <MushafIndexClient surahs={SURAH_LIST} />;
}
