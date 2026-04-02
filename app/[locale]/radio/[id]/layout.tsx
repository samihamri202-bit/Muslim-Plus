import type { Metadata } from 'next';
import { getRadios } from '@/lib/api';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const radios = await getRadios(locale);
  const radio = radios.find((item) => item.id.toString() === id);
  const name = radio?.name || `Radio ${id}`;

  return createLocalizedMetadata({
    locale,
    pathname: `/radio/${id}`,
    title: localeTitle(locale, name, `${name} | Quran Radio`),
    description: localeTitle(
      locale,
      `استمع إلى البث المباشر لمحطة ${name}.`,
      `Listen live to ${name}.`
    ),
    keywords: ['quran radio', name, 'live stream'],
  });
}

export default function RadioDetailLayout({ children }: { children: React.ReactNode }) {
  return children;
}

