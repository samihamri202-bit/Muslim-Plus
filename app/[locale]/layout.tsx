import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing'; // Fixed relative path
import { Inter, Cairo } from 'next/font/google';
import Navbar from '@/components/Navbar'; // Import Navbar
import Footer from '@/components/Footer'; // Import Footer
import "../globals.css";
import FloatingPlayer from "@/components/FloatingPlayer";
import { AudioProvider } from "@/context/AudioContext";
import { Analytics } from '@vercel/analytics/next';
import ThemeProvider from '@/components/ThemeProvider';
import type { Metadata } from 'next';
import { SITE_DESCRIPTION, SITE_NAME, getSiteUrl, localizedAlternates } from '@/lib/seo';

const inter = Inter({ subsets: ['latin'] });
const cairo = Cairo({ subsets: ['arabic'] });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;

  return {
    metadataBase: new URL(getSiteUrl()),
    title: {
      default: SITE_NAME,
      template: `%s | ${SITE_NAME}`,
    },
    description: SITE_DESCRIPTION,
    alternates: {
      ...localizedAlternates(''),
    },
    openGraph: {
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
      siteName: SITE_NAME,
      type: 'website',
      locale: locale === 'ar' ? 'ar_EG' : 'en_US',
      url: getSiteUrl(),
    },
    twitter: {
      card: 'summary_large_image',
      title: SITE_NAME,
      description: SITE_DESCRIPTION,
    },
    verification: {
      google: 'FqYn5Wr_oOa19byOrDOm-bRPGziBr9sp1bRq8Clae9A',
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
  // Await the params properly for Next.js 15
  const { locale } = await params;

  // Validate locale
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  // Fetch messages for the provider
  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const fontClass = locale === 'ar' ? cairo.className : inter.className;

  return (
    <html lang={locale} dir={dir} className="scroll-smooth" suppressHydrationWarning>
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