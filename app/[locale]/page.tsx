import { Link } from '@/i18n/routing';
import { getReciters, getRadios, getHadithBooks } from '@/lib/api';
import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import {
  Mic2,
  Radio as RadioIcon,
  BookOpen,
  PlayCircle,
  Quote,
  ArrowRight,
  Library,
  HeartHandshake,
  Clock
} from 'lucide-react';
import { createLocalizedMetadata, localeTitle } from '@/lib/seo';

const HADITH_BOOK_MAPPING: Record<string, string> = {
  "sahih-bukhari": "صحيح البخاري",
  "sahih-muslim": "صحيح مسلم",
  "al-tirmidhi": "جامع الترمذي",
  "abu-dawood": "سنن أبي داود",
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isRtl = locale === 'ar';
  const t = await getTranslations('Index');

  const [reciters, radios, hadithBooks] = await Promise.all([
    getReciters(locale),
    getRadios(locale),
    getHadithBooks()
  ]);

  const featuredReciters = reciters.slice(0, 8);
  const featuredRadios = radios.slice(0, 6);
  const featuredHadiths = hadithBooks.slice(0, 4);
  const services = [
    {
      title: t('service1'),
      desc: t('service1Desc'),
      icon: <Mic2 size={32} />,
      href: '/reciters',
    },
    {
      title: t('service2'),
      desc: t('service2Desc'),
      icon: <RadioIcon size={32} />,
      href: '/radio',
    },
    {
      title: t('service3'),
      desc: t('service3Desc'),
      icon: <PlayCircle size={32} />,
      href: '/videos',
    },
    {
      title: t('service4'),
      desc: t('service4Desc'),
      icon: <HeartHandshake size={32} />,
      href: '/sadaqah',
    },
  ];

  return (
    <main className="min-h-screen pb-32 overflow-hidden">
      {/* 1. الواجهة الرئيسية الفخمة */}
      <section className="relative min-h-[85vh] py-20 overflow-hidden flex items-center">
        <div className="mx-auto max-w-7xl px-6 text-center w-full">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#141418] border border-[#D4AF37]/40 mb-8 shadow-[0_0_20px_rgba(212,175,55,0.15)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F3E5AB] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4AF37]"></span>
            </span>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-[#F3E5AB]">
              {t('platformLabel')}
            </span>
          </div>

          <h1 className="text-5xl md:text-8xl font-black text-white mb-8 tracking-tight leading-[1.05]">
            {t('title')} <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FFF3C4] via-[#D4AF37] to-[#AA7C11]">
              {t('divineLight')}
            </span>
          </h1>

          <p className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto mb-12 font-medium leading-relaxed">
            {t('description')}
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            <Link
              href="/mushaf"
              className="px-10 py-5 bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] text-[#08080A] rounded-2xl font-extrabold shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:brightness-110 transition-all active:scale-95"
            >
              {isRtl ? 'اقرأ المصحف' : 'Read Quran'}
            </Link>

            <Link
              href="/reciters"
              className="px-10 py-5 bg-white/10 text-[#F3E5AB] border border-[#D4AF37]/45 rounded-2xl font-bold hover:bg-white/20 hover:border-[#F3E5AB] active:bg-white active:text-[#08080A] transition-all shadow-lg active:scale-95"
            >
              {t('startListening')}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 space-y-32">

        {/* 2. شبكة الخدمات بالأسود والذهبي */}
        <section className="py-8">
          <div className="text-center mb-16">
            <h2 className="text-sm font-black uppercase tracking-[0.3em] text-[#D4AF37] mb-3">
              {t('servicesTitle')}
            </h2>
            <h3 className="text-3xl md:text-5xl font-black text-white tracking-tight">
              {t('servicesSubtitle')}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 lg:gap-8">
            {services.map((service, i) => (
              <Link
                key={i}
                href={service.href as any}
                className="group relative p-8 md:p-10 bg-[#121216]/90 rounded-[36px] border border-[#D4AF37]/25 hover:border-[#D4AF37] transition-all duration-300 hover:-translate-y-1 active:scale-95"
              >
                <div className={`flex flex-col items-center sm:items-start gap-6 ${isRtl ? 'text-center sm:text-right' : 'text-center sm:text-left'}`}>
                  <div className="w-16 h-16 rounded-2xl bg-[#1A1A20] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] group-hover:bg-[#D4AF37] group-hover:text-[#08080A] transition-all duration-300">
                    {service.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-2xl font-black text-white mb-2 group-hover:text-[#F3E5AB] transition-colors">
                      {service.title}
                    </h4>
                    <p className="text-gray-400 font-medium leading-relaxed max-w-sm">
                      {service.desc}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 3. قسم المصحف والتفسير */}
        <section className="relative bg-[#111115] border border-[#D4AF37]/35 rounded-[44px] overflow-hidden p-10 lg:p-20 text-white shadow-2xl">
          <div className={`relative z-10 flex flex-col lg:flex-row items-center justify-between gap-16 ${isRtl ? 'lg:flex-row-reverse' : ''}`}>
            <div className={`max-w-xl ${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1C1C22] border border-[#D4AF37]/40 text-sm font-black uppercase tracking-[0.2em] text-[#F3E5AB] mb-6">
                <Library size={16} className="text-[#D4AF37]" />
                {isRtl ? 'المصحف والتفسير' : 'Mushaf & Tafsir'}
              </h2>
              <h3 className="text-4xl md:text-5xl lg:text-6xl font-black mb-6 leading-[1.15] tracking-tight text-white">
                {isRtl ? 'تجربة قراءة وتفسير تلامس الروح' : 'A Reading Experience with Tafsir'}
              </h3>
              <p className="text-gray-300 text-lg mb-6 leading-relaxed font-medium">
                {isRtl ? 'خطوط عثمانية أصيلة، ألوان مريحة للعين، وواجهة خالية من المشتتات لتعيش مع آيات الله والتفسير في أي وقت.' : 'Authentic Uthmani fonts, eye-friendly colors, and a distraction-free interface to connect with the words of Allah and the tafsir anytime.'}
              </p>
              <div className="flex flex-wrap gap-2 mb-10">
                <span className="px-3.5 py-1.5 rounded-full bg-[#1A1A20] border border-[#D4AF37]/30 text-xs font-bold text-[#F3E5AB]">{isRtl ? 'التفسير المدمج' : 'Built-in Tafsir'}</span>
                <span className="px-3.5 py-1.5 rounded-full bg-[#1A1A20] border border-[#D4AF37]/30 text-xs font-bold text-[#F3E5AB]">{isRtl ? 'قراءة مريحة' : 'Comfort Reading'}</span>
              </div>
              <Link href="/mushaf" className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#F3E5AB] via-[#D4AF37] to-[#AA7C11] text-[#08080A] rounded-2xl font-extrabold hover:brightness-110 transition-all active:scale-95 group">
                <span>{isRtl ? 'تصفح المصحف والتفسير' : 'Open Mushaf & Tafsir'}</span>
                <ArrowRight size={20} className={isRtl ? 'rotate-180' : ''} />
              </Link>
            </div>

            <div className="relative w-full lg:w-1/2 aspect-square lg:aspect-video bg-[#0A0A0D] rounded-[36px] border border-[#D4AF37]/30 flex items-center justify-center overflow-hidden shadow-2xl">
              <BookOpen size={120} className="text-[#D4AF37]/15 absolute" />
              <div className="quran-text text-[#F3E5AB] text-3xl md:text-5xl leading-loose text-center px-10 select-none">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            </div>
          </div>
        </section>

        {/* 4. قسم الأذكار والختمة */}
        <section>
          <div className={`flex flex-col md:flex-row items-end justify-between gap-8 mb-12 ${isRtl ? 'md:flex-row-reverse' : ''}`}>
            <div className={`max-w-2xl ${isRtl ? 'text-right' : 'text-left'}`}>
              <div className={`flex items-center gap-3 mb-4 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="h-px w-10 bg-[#D4AF37]"></span>
                <span className="text-xs font-black uppercase tracking-[0.2em] text-[#D4AF37]">
                  {isRtl ? 'رفيقك اليومي والختمة' : 'Daily Companion & Khatma'}
                </span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tight">
                {isRtl ? 'الأذكار ومواقيت الصلاة والختمة' : 'Daily Azkar, Prayer Times & Khatma'}
              </h2>
              <p className="text-gray-400 font-medium text-lg leading-relaxed">
                {isRtl ? 'حافظ على أذكارك اليومية وتابع مواقيت الصلاة والختمة بدقة حسب موقعك من خلال واجهة تفاعلية.' : 'Maintain your daily supplications and track accurate prayer times and Khatma progress based on your location.'}
              </p>
            </div>
            <Link href="/daily" className="shrink-0 group flex items-center gap-3 px-8 py-4 bg-[#141418] text-[#F3E5AB] rounded-2xl font-bold hover:border-[#D4AF37] transition-all border border-[#D4AF37]/35">
