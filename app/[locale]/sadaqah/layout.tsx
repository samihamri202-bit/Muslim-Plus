import type { Metadata } from 'next';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return createLocalizedMetadata({
    locale,
    pathname: '/sadaqah',
    title: localeTitle(locale, 'صدقة جارية ودعاء', 'Sadaqah Jariyah & Duaa'),
    description: localeTitle(
      locale,
      'أنشئ صفحة دعاء وصدقة جارية لفقيدك وشاركها بسهولة مع العائلة والأصدقاء.',
      'Create a sadaqah jariyah and duaa page for your loved one and share it with family and friends.'
    ),
    keywords: ['sadaqah', 'duaa', 'charity', 'صدقة جارية'],
  });
}

export default function SadaqahLayout({ children }: { children: React.ReactNode }) {
  return children;
}

