import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { Inter, Cairo } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import "../globals.css";
import FloatingPlayer from "@/components/FloatingPlayer";
import { AudioProvider } from "@/context/AudioContext";
import { Analytics } from '@vercel/analytics/next';
import ThemeProvider from '@/components/ThemeProvider';
import type { Metadata } from 'next';
import { getSiteUrl, localizedAlternates } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'] });
const cairo = Cairo({ subsets: ['arabic'] });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';

  const siteTitle = isAr
    ? 'سامي للقرآن الكريم | SamiQuran - المصحف، الأذكار، ومواقيت الصلاة'
    : 'SamiQuran | سامي للقرآن الكريم - Quran, Azkar & Prayer Times';

  const siteDesc = isAr
    ? 'منصة سامي للقرآن الكريم (SamiQuran) بإشراف سامي حمريط. استمع وتدبر القرآن الكريم بأصوات كبار القراء، إذاعات القرآن المباشرة، الأذكار، السبحة الإلكترونية، ومواقيت الصلاة.'
    : 'SamiQuran digital platform by Sami Hamrit for listening, reading, and reflecting on the Holy Quran, Azkar, and Prayer Times.';

  const previewImage = 'https://ibb.co';

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: siteTitle,
      template: isAr ? '%s | سامي للقرآن الكريم' : '%s | SamiQuran',
    },
    description: siteDesc,
    icons: {
      icon: 'https://ibb.co',
      apple: 'https://ibb.co',
    },
    keywords: [
      'سامي للقرآن الكريم',
      'سامي للقرآن',
      'SamiQuran',
      'سامي حمريط',
      'القرآن الكريم',
      'أذكار الصباح والمساء',
      'مواقيت الصلاة',
      'إذاعة القرآن الكريم',
      'السبحة الإلكترونية',
    ],
    authors: [{ name: 'سامي حمريط' }],
    alternates: {
      ...localizedAlternates(''),
    },
    openGraph: {
      title: siteTitle,
      description: siteDesc,
      siteName: 'سامي للقرآن الكريم | SamiQuran',
      type: 'website',
      locale: isAr ? 'ar_SA' : 'en_US',
      url: getSiteUrl(),
      images: [
        {
          url: previewImage,
          width: 1200,
          height: 630,
          alt: 'سامي للقرآن الكريم - SamiQuran',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: siteTitle,
      description: siteDesc,
      images: [previewImage],
    },
    robots: {
      index: true,
      follow: true,
    },
    verification: {
      google: '1BX-3KkTF-Q1-yK4pZ870cgsK6hTon0WLLSuIxxgOmk',
    },
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const fontClass = locale === 'ar' ? cairo.className : inter.className;

  return (
    <html lang={locale} dir={dir} className="dark scroll-smooth" suppressHydrationWarning>
      <body className={`${fontClass} bg-background text-foreground antialiased min-h-screen flex flex-col transition-colors`}>
        <ThemeProvider>
          <NextIntlClientProvider messages={messages}>
            <AudioProvider>
              <Navbar />
              <div className="grow">{children}</div>
              <FloatingPlayer />
              <Footer />
            </AudioProvider>
          </NextIntlClientProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}


