import type { MetadataRoute } from 'next';
import { SURAH_LIST } from '@/lib/quranpedia';
import { getSiteUrl, localizedPath } from '@/lib/seo';
import { HADITH_BOOK_ENGLISH_NAMES } from '@/lib/hadithBooks';

const locales = ['en', 'ar'] as const;
const staticRoutes = ['', '/mushaf', '/hadith', '/reciters', '/radio', '/videos', '/daily', '/sadaqah'];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const entries: MetadataRoute.Sitemap = [];
  const lastModified = new Date();

  for (const locale of locales) {
    for (const route of staticRoutes) {
      entries.push({
        url: `${siteUrl}${localizedPath(locale, route)}`,
        lastModified,
      });
    }

    for (const surah of SURAH_LIST) {
      entries.push({
        url: `${siteUrl}${localizedPath(locale, `/mushaf/${surah.id}`)}`,
        lastModified,
      });
    }

    for (const bookSlug of Object.keys(HADITH_BOOK_ENGLISH_NAMES)) {
      entries.push({
        url: `${siteUrl}${localizedPath(locale, `/hadith/${bookSlug}`)}`,
        lastModified,
      });
    }
  }

  return entries;
}

