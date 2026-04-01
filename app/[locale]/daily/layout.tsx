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
    pathname: '/daily',
    title: localeTitle(locale, 'الأذكار ومواقيت الصلاة', 'Daily Azkar & Prayer Times'),
    description: localeTitle(
      locale,
      'تابع الأذكار اليومية ومواقيت الصلاة وحالة الختمة في مكان واحد.',
      'Track daily supplications, prayer times, and khatma progress in one place.'
    ),
    keywords: ['azkar', 'prayer times', 'daily islamic tools'],
  });
}

export default function DailyLayout({ children }: { children: React.ReactNode }) {
  return children;
}

