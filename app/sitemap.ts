import type { MetadataRoute } from 'next';
import { SURAH_LIST } from '@/lib/quranpedia';
import { getSiteUrl, localizedPath } from '@/lib/seo';
import { HADITH_BOOK_ENGLISH_NAMES } from '@/lib/hadithBooks';

const locales = ['en', 'ar'] as const;
const staticRoutes = ['', '/mushaf', '/hadith', '/reciters', '/radio', '/videos', '/daily', '/sadaqah'];

function pushEntry(
  entries: MetadataRoute.Sitemap,
  url: string,
  lastModified: Date,
  priority: number,
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']
) {
  entries.push({ url, lastModified, priority, changeFrequency });
}

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];
  const lastModified = new Date();

  for (const locale of locales) {
    for (const route of staticRoutes) {
      const isHome = route === '';
      const isCollection = route !== '';
      pushEntry(
        entries,
        `${siteUrl}${localizedPath(locale, route)}`,
        lastModified,
        isHome ? 1 : isCollection ? 0.8 : 0.6,
        isHome ? 'weekly' : 'monthly'
      );
    }

    for (const surah of SURAH_LIST) {
      pushEntry(
        entries,
        `${siteUrl}${localizedPath(locale, `/mushaf/${surah.id}`)}`,
        lastModified,
        0.6,
        'monthly'
      );
    }

    for (const bookSlug of Object.keys(HADITH_BOOK_ENGLISH_NAMES)) {
      pushEntry(
        entries,
        `${siteUrl}${localizedPath(locale, `/hadith/${bookSlug}`)}`,
        lastModified,
        0.6,
        'monthly'
      );
    }
  }

  return entries;
}

