import type { Metadata } from 'next';

export const SITE_NAME = 'QuranPro';
export const SITE_DESCRIPTION =
  'Explore the Noble Quran, hadith collections, reciters, radio stations, videos, and daily Islamic tools in Arabic and English.';

export const HADITH_BOOK_SLUGS = [
  'sahih-bukhari',
  'sahih-muslim',
  'al-tirmidhi',
  'abu-dawood',
  'ibn-e-majah',
  'sunan-nasai',
  'mishkat',
  'musnad-ahmad',
  'al-silsila-sahiha',
];

const FALLBACK_SITE_URL = 'https://quran-pro-v-1.vercel.app';

export function getSiteUrl() {
  const candidate = process.env.NEXT_PUBLIC_SITE_URL || process.env.VERCEL_URL;

  if (!candidate) return FALLBACK_SITE_URL;
  if (candidate.startsWith('http://') || candidate.startsWith('https://')) return candidate.replace(/\/$/, '');

  return `https://${candidate.replace(/\/$/, '')}`;
}

export function toAbsoluteUrl(pathname: string) {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return new URL(normalizedPath, getSiteUrl()).toString();
}

export function localizedPath(locale: string, pathname = '') {
  const normalizedPath = pathname.startsWith('/') ? pathname : pathname ? `/${pathname}` : '';
  return `/${locale}${normalizedPath}`;
}

export function localizedAlternates(pathname = '') {
  return {
    languages: {
      en: toAbsoluteUrl(localizedPath('en', pathname)),
      ar: toAbsoluteUrl(localizedPath('ar', pathname)),
    },
  };
}

interface CreateMetadataOptions {
  locale: string;
  pathname?: string;
  title: string;
  description: string;
  keywords?: string[];
  noIndex?: boolean;
}

export function createLocalizedMetadata({
  locale,
  pathname = '',
  title,
  description,
  keywords,
  noIndex = false,
}: CreateMetadataOptions): Metadata {
  const canonical = toAbsoluteUrl(localizedPath(locale, pathname));
  const metadata: Metadata = {
    title,
    description,
    alternates: {
      canonical,
      ...localizedAlternates(pathname),
    },
    openGraph: {
      title,
      description,
      siteName: SITE_NAME,
      type: 'website',
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      url: canonical,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };

  if (keywords?.length) metadata.keywords = keywords;
  if (noIndex) metadata.robots = { index: false, follow: false };

  return metadata;
}

export function localeTitle(locale: string, arabic: string, english: string) {
  return locale === 'ar' ? arabic : english;
}

