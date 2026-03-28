import { Metadata } from 'next';
import SadaqahClient from './SadaqahClient';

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
  } catch (e) {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, token } = await params;
  const isRtl = locale === 'ar';

  const data = decodeToken(token);
  const name = data?.n || "";

  const title = name
    ? (isRtl ? `صدقة جارية عن روح ${name}` : `Sadaqah Jariyah for ${name}`)
    : (isRtl ? 'صدقة جارية' : 'Sadaqah Jariyah');

  const description = name
    ? (isRtl ? `نسألكم الدعاء وقراءة الفاتحة لروح ${name}. شارك الصفحة لتكون صدقة جارية.` : `Please make Duaa for ${name}. Share this page as a continuous charity.`)
    : (isRtl ? 'صفحة صدقة جارية ودعاء للمتوفي' : 'Sadaqah Jariyah and Duaa page');

  // 🔥 تأمين الرابط: إذا كان VERCEL_URL غير موجود، استخدم الدومين الثابت مباشرة
  const vercelUrl = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || vercelUrl || 'https://quran-pro-v-1.vercel.app';

  const ogImageUrl = `${baseUrl}/api/og/sadaqah?token=${token}`;

  return {
    title,
    description,
    // 🔥 إضافة metadataBase تجبر Next.js على تصحيح الروابط وقبولها
    metadataBase: new URL(baseUrl),
    openGraph: {
      title,
      description,
      siteName: 'QuranPro',
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: title,
        }
      ]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    }
  };
}

export default async function SadaqahSharedPage({ params }: PageProps) {
  const { locale, token } = await params;
  const data = decodeToken(token);

  return <SadaqahClient token={token} locale={locale} initialData={data} />;
}