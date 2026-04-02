import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

async function getVideoInfo(locale: string, videoId: string) {
  const lang = locale === 'en' ? 'eng' : 'ar';
  try {
    const [videosRes, typesRes] = await Promise.all([
      fetch(`https://www.mp3quran.net/api/v3/videos?language=${lang}`, {
        next: { revalidate: 3600 },
      }),
      fetch(`https://mp3quran.net/api/v3/video_types?language=${lang}`, {
        next: { revalidate: 3600 },
      }),
    ]);

    if (!videosRes.ok || !typesRes.ok) return null;

    const videosData = await videosRes.json();
    const typesData = await typesRes.json();

    let found: { reciter_name: string; video_type: number } | null = null;

    for (const reciterObj of videosData.videos || []) {
      for (const vid of reciterObj.videos || []) {
        const constructedId = `${reciterObj.id}-${vid.id}`;
        if (constructedId === videoId) {
          found = {
            reciter_name: reciterObj.reciter_name,
            video_type: vid.video_type,
          };
          break;
        }
      }
      if (found) break;
    }

    const categoryName = typesData.video_types?.find?.((t: { id: number; video_type: string }) => t.id === found?.video_type)?.video_type;

    return { ...found, categoryName };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; videoId: string }>;
}): Promise<Metadata> {
  const { locale, videoId } = await params;
  const video = await getVideoInfo(locale, videoId);
  const name = video?.reciter_name || `Video ${videoId}`;

  return createLocalizedMetadata({
    locale,
    pathname: `/videos/${videoId}`,
    title: localeTitle(locale, name, `${name} | Video`),
    description: localeTitle(
      locale,
      video?.categoryName
        ? `شاهد التلاوة المرئية ل${name} ضمن ${video.categoryName}.`
        : `شاهد الفيديو القرآني الخاص بـ ${name}.`,
      video?.categoryName
        ? `Watch the visual recitation by ${name} in ${video.categoryName}.`
        : `Watch the Quran video for ${name}.`
    ),
    keywords: ['quran video', name, video?.categoryName || 'video'],
  });
}

export default function VideoDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}

