import type { Metadata } from 'next';

export const SITE_NAME = 'SamiQuran | سامي للقرآن';
export const SITE_DESCRIPTION =
  'منصة سامي للقرآن بإشراف سامي حمريط — تصفح القرآن الكريم، استمع لأشهر القراء، مواقيت الصلاة والأذان، والأحاديث النبوية. Explore the Noble Quran, hadith collections, reciters, Adhan, and daily Islamic tools by Sami Hamrit.';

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

const FALLBACK_SITE_URL = 'https://vercel.app';

function normalizeSiteUrl(value: string) {
  const trimmed = value.trim().replace(/\/$/, '');
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  return `https://${trimmed}`;
}

export function getSiteUrl() {
  // Explicit env vars always win.
  const explicit = process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL;
  if (explicit) return normalizeSiteUrl(explicit);

  // In preview builds, prefer the production project domain over preview URL.
  const productionVercelDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (productionVercelDomain) return normalizeSiteUrl(productionVercelDomain);

  const deploymentUrl = process.env.VERCEL_URL;
  if (deploymentUrl) return normalizeSiteUrl(deploymentUrl);

  return FALLBACK_SITE_URL;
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
