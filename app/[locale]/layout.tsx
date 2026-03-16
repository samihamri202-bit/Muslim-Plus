import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '../../i18n/routing'; // Fixed relative path
import { Inter, Cairo } from 'next/font/google';
import Navbar from '../../components/Navbar'; // Import Navbar
import Footer from '../../components/Footer'; // Import Footer
import "../globals.css";
import FloatingPlayer from "@/components/FloatingPlayer";
import {AudioProvider} from "@/context/AudioContext";
import { Analytics } from '@vercel/analytics/next';

const inter = Inter({ subsets: ['latin'] });
const cairo = Cairo({ subsets: ['arabic'] });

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
    <html lang={locale} dir={dir} className="scroll-smooth">
    <body className={`${fontClass} bg-white text-slate-900 antialiased min-h-screen flex flex-col`}>
    <NextIntlClientProvider messages={messages}>
      <AudioProvider>
        <Navbar />
        <div className="flex-grow">{children}</div>
        <FloatingPlayer />
        <Footer />
      </AudioProvider>
    </NextIntlClientProvider>
    <Analytics />
    </body>
    </html>
  );
}