import { Metadata } from 'next';
import SadaqahClient from './SadaqahClient';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

interface PageProps {
  params: Promise<{ locale: string; token: string }>;
}

function decodeToken(token: string) {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const decodedString = decodeURIComponent(Buffer.from(base64, 'base64').toString('binary'));
    return JSON.parse(decodedString);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, token } = await params;

  const data = decodeToken(token);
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
  const data = decodeToken(token);

  return <SadaqahClient token={token} locale={locale} initialData={data} />;
}