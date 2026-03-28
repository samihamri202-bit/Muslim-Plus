import { Metadata } from 'next';
import SadaqahClient from './SadaqahClient';

interface PageProps {
  params: Promise<{ locale: string; token: string }>;
}

// دالة خادمة (Server-Side) لفك التشفير
function decodeToken(token: string) {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    // فك التشفير بأمان باستخدام Buffer (الأفضل للسيرفر)
    const decodedString = decodeURIComponent(Buffer.from(base64, 'base64').toString('binary'));
    return JSON.parse(decodedString);
  } catch (e) {
    return null;
  }
}

// 🔥 توليد معلومات المشاركة (Open Graph Preview) للواتساب وفيسبوك
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, token } = await params;
  const isRtl = locale === 'ar';

  const data = decodeToken(token);
  const name = data?.n || "";

  // تخصيص العنوان والوصف ليحتوي على اسم المتوفي!
  const title = name
    ? (isRtl ? `صدقة جارية عن روح ${name}` : `Sadaqah Jariyah for ${name}`)
    : (isRtl ? 'صدقة جارية' : 'Sadaqah Jariyah');

  const description = name
    ? (isRtl ? `نسألكم الدعاء وقراءة الفاتحة لروح ${name}. شارك الصفحة لتكون صدقة جارية.` : `Please make Duaa for ${name}. Share this page as a continuous charity.`)
    : (isRtl ? 'صفحة صدقة جارية ودعاء للمتوفي' : 'Sadaqah Jariyah and Duaa page');

  // 🔥 رابط الصورة الديناميكية الذي يقوم برسم البطاقة واسم المتوفي
  const ogImageUrl = `/api/og/sadaqah?token=${token}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: 'QuranPro',
      type: 'website',
      images: [
        {
          url: ogImageUrl, // إخبار منصات التواصل (واتساب، فيسبوك) بمكان الصورة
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
      images: [ogImageUrl], // لتويتر / X
    }
  };
}

// صفحة السيرفر التي تقوم بتمرير البيانات إلى صفحة العميل التفاعلية
export default async function SadaqahSharedPage({ params }: PageProps) {
  const { locale, token } = await params;
  const data = decodeToken(token);

  return <SadaqahClient token={token} locale={locale} initialData={data} />;
}