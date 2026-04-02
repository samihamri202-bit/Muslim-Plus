import { Metadata } from 'next';
import SadaqahClient from './SadaqahClient';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';
import { parseSadaqahParam } from '@/lib/sadaqahUrl';

interface PageProps {
  params: Promise<{ locale: string; token: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, token } = await params;

  const parsed = parseSadaqahParam(token);
  const data = parsed.data;
  const name = data?.n || "";

  const title = name
    ? localeTitle(locale, `صدقة جارية عن روح ${name}`, `Sadaqah Jariyah for ${name}`)
    : localeTitle(locale, 'صدقة جارية', 'Sadaqah Jariyah');

  const description = name
    ? localeTitle(
        locale,
        `نسألكم الدعاء وقراءة الفاتحة لروح ${name}. شارك الصفحة لتكون صدقة جارية.`,
        `Please make Duaa for ${name}. Share this page as a continuous charity.`
      )
    : localeTitle(locale, 'صفحة صدقة جارية ودعاء للمتوفي', 'Sadaqah Jariyah and Duaa page');

  return createLocalizedMetadata({
    locale,
    pathname: `/sadaqah/${token}`,
    title,
    description,
    noIndex: true,
  });
}

export default async function SadaqahSharedPage({ params }: PageProps) {
  const { locale, token } = await params;
  const parsed = parseSadaqahParam(token);

  return <SadaqahClient token={parsed.tokenKey || token} locale={locale} initialData={parsed.data} />;
}