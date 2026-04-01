import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; videoId?: string }>;
}): Promise<Metadata> {
  const { locale, videoId } = await params;

  return createLocalizedMetadata({
    locale,
    pathname: videoId ? `/videos/${videoId}` : '/videos',
    title: videoId
      ? localeTitle(locale, `فيديو قرآني ${videoId}`, `Quran Video ${videoId}`)
      : localeTitle(locale, 'تلاوات مرئية', 'Quran Video Gallery'),
    description: localeTitle(
      locale,
      videoId
        ? `شاهد الفيديو القرآني رقم ${videoId} مع عرض مرئي واضح.`
        : 'تصفح مكتبة الفيديوهات القرآنية والتلاوات المرئية من القراء المميزين.',
      videoId
        ? `Watch Quran video ${videoId} with a clean visual experience.`
        : 'Browse a curated gallery of Quran recitation videos and visual Quran content.'
    ),
    keywords: ['quran videos', 'visual recitations', 'تلاوات مرئية'],
  });
}

export default function VideosLayout({ children }: { children: React.ReactNode }) {
  return children;
}

