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
      icon: <Mic2 className="w-5 h-5 md:w-8 md:h-8" />,
      href: '/reciters',
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50/40 dark:bg-blue-900/10',
      borderColor: 'hover:border-blue-200 dark:hover:border-blue-800'
    },
    {
      title: t('service2'),
      desc: t('service2Desc'),
      icon: <RadioIcon className="w-5 h-5 md:w-8 md:h-8" />,
      href: '/radio',
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50/40 dark:bg-purple-900/10',
      borderColor: 'hover:border-purple-200 dark:hover:border-purple-800'
    },
    {
      title: t('service3'),
      desc: t('service3Desc'),
      icon: <PlayCircle className="w-5 h-5 md:w-8 md:h-8" />,
      href: '/videos',
      color: 'text-teal-600 dark:text-teal-400',
      bg: 'bg-teal-50/40 dark:bg-teal-900/10',
      borderColor: 'hover:border-teal-200 dark:hover:border-teal-800'
    },
    {
      title: t('service4'),
      desc: t('service4Desc'),
      icon: <HeartHandshake className="w-5 h-5 md:w-8 md:h-8" />,
      href: '/sadaqah',
      color: 'text-rose-600 dark:text-rose-400',
      bg: 'bg-rose-50/40 dark:bg-rose-900/10',
      borderColor: 'hover:border-rose-200 dark:hover:border-rose-800'
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 pb-20 md:pb-32 dark:bg-slate-950 overflow-hidden">
      {/* ── الواجهة الافتتاحية (Hero) ── */}
      <section className="relative min-h-[75svh] md:min-h-svh pt-20 pb-12 md:py-24 overflow-hidden flex items-center">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-linear-to-b from-emerald-50/60 dark:from-emerald-900/20 to-transparent -z-10"></div>

        <div className="mx-auto max-w-7xl px-4 md:px-6 text-center w-full">
          <div className="inline-flex items-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-emerald-50 border border-emerald-100 mb-5 md:mb-8 dark:bg-emerald-900/30 dark:border-emerald-800/50 shadow-sm">
            <span className="relative flex h-1.5 w-1.5 md:h-2 md:w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 md:h-2 md:w-2 bg-emerald-500"></span>
            </span>
            <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">
              {t('platformLabel')}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-8xl font-black text-slate-900 dark:text-slate-100 mb-4 md:mb-8 tracking-tighter leading-[1.1] md:leading-[0.9]">
            {t('title')} <br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-teal-500">
              {t('divineLight')}
            </span>
          </h1>

          <p className="text-sm md:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-8 md:mb-12 font-medium leading-relaxed px-2">
            {t('description')}
          </p>

          <div className="flex flex-wrap justify-center gap-3 md:gap-6">
            <Link href="/mushaf" className="px-6 py-3.5 md:px-10 md:py-5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-xl md:rounded-2xl text-sm md:text-base font-bold shadow-xl shadow-slate-900/20 hover:bg-emerald-600 dark:hover:bg-emerald-500 transition-all active:scale-95">
              {isRtl ? 'اقرأ المصحف' : 'Read Quran'}
            </Link>
            <Link href="/reciters" className="px-6 py-3.5 md:px-10 md:py-5 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-xl md:rounded-2xl text-sm md:text-base font-bold hover:bg-slate-50 dark:hover:bg-slate-800 transition-all shadow-sm active:scale-95">
              {t('startListening')}
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 md:px-6 space-y-14 md:space-y-40">
        {/* ── قسم الخدمات ── */}
        <section className="py-4 md:py-12">
          <div className="text-center mb-8 md:mb-16">
            <h2 className="text-xs md:text-sm font-black uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400 mb-2 md:mb-3">
              {t('servicesTitle')}
            </h2>
            <h3 className="text-xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
              {t('servicesSubtitle')}
            </h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-6 lg:gap-8">
            {services.map((service, i) => (
              <Link
                key={i}
                href={service.href as any}
                className={`group relative p-4 md:p-10 ${service.bg} rounded-2xl md:rounded-[40px] border-2 border-transparent ${service.borderColor} transition-all duration-500 hover:bg-white dark:hover:bg-slate-900 hover:shadow-2xl`}
              >
                <div className={`flex flex-col items-center sm:items-start gap-3 md:gap-6 ${isRtl ? 'text-center sm:text-right' : 'text-center sm:text-left'}`}>
                  <div className={`w-11 h-11 md:w-16 md:h-16 rounded-xl md:rounded-2xl bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center ${service.color} group-hover:scale-110 transition-all duration-500`}>
                    {service.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm md:text-2xl font-black text-slate-900 dark:text-slate-100 mb-1 md:mb-2">
                      {service.title}
                    </h4>
                    <p className="text-[11px] md:text-base text-slate-500 dark:text-slate-400 font-medium leading-relaxed line-clamp-2 md:line-clamp-none">
                      {service.desc}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ── قسم المصحف والتفسير ── */}
        <section className="relative bg-emerald-900 dark:bg-emerald-950 rounded-3xl md:rounded-[50px] overflow-hidden p-6 md:p-10 lg:p-20 text-white shadow-2xl">
          <div className={`relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 md:gap-16 ${isRtl ? 'lg:flex-row-reverse' : ''}`}>
            <div className={`max-w-xl ${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className="inline-flex items-center gap-1.5 md:gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-emerald-800/50 border border-emerald-700/50 text-xs md:text-sm font-black uppercase tracking-[0.2em] text-emerald-300 mb-4 md:mb-6">
                <Library className="w-3.5 h-3.5 md:w-4 md:h-4" />
                {isRtl ? 'المصحف والتفسير' : 'Mushaf & Tafsir'}
              </h2>
              <h3 className="text-2xl md:text-5xl lg:text-6xl font-black mb-3 md:mb-6 leading-[1.2] md:leading-[1.1] tracking-tight">
                {isRtl ? 'تجربة قراءة وتفسير تلامس الروح' : 'A Reading Experience with Tafsir'}
              </h3>
              <p className="text-emerald-100/80 text-xs md:text-lg mb-5 md:mb-6 leading-relaxed font-medium">
                {isRtl ? 'خطوط عثمانية أصيلة، ألوان مريحة للعين، وواجهة خالية من المشتتات لتعيش مع آيات الله والتفسير في أي وقت.' : 'Authentic Uthmani fonts, eye-friendly colors, and a distraction-free interface.'}
              </p>
              <Link href="/mushaf" className="inline-flex items-center gap-2 md:gap-3 px-5 py-3 md:px-8 md:py-4 bg-white text-emerald-900 rounded-xl md:rounded-2xl text-xs md:text-base font-bold hover:bg-emerald-50 transition-all active:scale-95 shadow-xl group">
                <span>{isRtl ? 'تصفح المصحف والتفسير' : 'Open Mushaf & Tafsir'}</span>
                <ArrowRight className={`w-4 h-4 md:w-5 md:h-5 ${isRtl ? 'rotate-180' : ''}`} />
              </Link>
            </div>

            <div className="relative w-full lg:w-1/2 py-8 md:py-0 md:aspect-square lg:aspect-video bg-emerald-950/40 rounded-2xl md:rounded-[40px] border border-emerald-800/50 flex items-center justify-center overflow-hidden shadow-2xl">
              <BookOpen className="w-16 h-16 md:w-28 md:h-28 text-emerald-500/20 absolute" />
              <div className="text-emerald-400/40 font-arabic text-xl md:text-5xl leading-loose text-center px-4 md:px-10 select-none">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            </div>
          </div>
        </section>

        {/* ── قسم الأذكار ومواقيت الصلاة ── */}
        <section>
          <div className={`flex flex-col md:flex-row items-start md:items-end justify-between gap-4 md:gap-8 mb-6 md:mb-12 ${isRtl ? 'md:flex-row-reverse' : ''}`}>
            <div className={`max-w-2xl ${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className="text-xl md:text-5xl font-black text-slate-900 dark:text-slate-100 mb-2 md:mb-4 tracking-tight">
                {isRtl ? 'الأذكار ومواقيت الصلاة والختمة' : 'Daily Azkar, Prayer Times & Khatma'}
              </h2>
            </div>
            <Link href="/daily" className="shrink-0 flex items-center gap-2 md:gap-3 px-4 py-2.5 md:px-8 md:py-4 bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 rounded-xl md:rounded-2xl text-xs md:text-base font-bold">
              <span>{isRtl ? 'تصفح الأذكار والختمة' : 'Explore Azkar & Khatma'}</span>
              <ArrowRight className={`w-4 h-4 md:w-5 md:h-5 ${isRtl ? 'rotate-180' : ''}`} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl md:rounded-[40px] p-5 md:p-10">
              <div className={`flex items-center gap-4 md:gap-6 mb-5 md:mb-8 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <div className="h-11 w-11 md:h-16 md:w-16 bg-amber-50 dark:bg-amber-900/20 text-amber-500 dark:text-amber-400 rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm">
                  <HeartHandshake className="w-5 h-5 md:w-8 md:h-8" />
                </div>
                <div className={isRtl ? 'text-right' : 'text-left'}>
                  <h3 className="text-lg md:text-2xl font-black text-slate-900 dark:text-slate-100 mb-0.5 md:mb-1">{isRtl ? 'أذكار تفاعلية' : 'Interactive Azkar'}</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-bold text-xs md:text-sm uppercase tracking-widest">{isRtl ? 'عداد ذكي' : 'Smart Counter'}</p>
                </div>
              </div>
              <div className={`w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center justify-between ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="text-sm md:text-base text-slate-900 dark:text-slate-100 font-black">{isRtl ? 'أستغفر الله' : 'Astaghfirullah'}</span>
                <span className="h-8 md:h-10 px-4 md:px-5 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg md:rounded-xl flex items-center justify-center font-black shadow-md text-xs md:text-sm tracking-widest">100</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl md:rounded-[40px] p-5 md:p-10">
              <div className={`flex items-center gap-4 md:gap-6 mb-5 md:mb-8 ${isRtl ? 'flex-row-reverse' : ''}`}>
                <div className="h-11 w-11 md:h-16 md:w-16 bg-blue-50 dark:bg-blue-900/20 text-blue-500 dark:text-blue-400 rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm">
                  <Clock className="w-5 h-5 md:w-8 md:h-8" />
                </div>
                <div className={isRtl ? 'text-right' : 'text-left'}>
                  <h3 className="text-lg md:text-2xl font-black text-slate-900 dark:text-slate-100 mb-0.5 md:mb-1">{isRtl ? 'مواقيت دقيقة' : 'Accurate Timings'}</h3>
                  <p className="text-slate-500 dark:text-slate-400 font-bold text-xs md:text-sm uppercase tracking-widest">{isRtl ? 'مبنية على موقعك' : 'Location Based'}</p>
                </div>
              </div>
              <div className={`w-full bg-slate-50 dark:bg-slate-800/50 rounded-xl md:rounded-2xl p-3 md:p-4 flex items-center justify-between ${isRtl ? 'flex-row-reverse' : ''}`}>
                <span className="text-sm md:text-base text-slate-900 dark:text-slate-100 font-black">{isRtl ? 'الفجر' : 'Fajr'}</span>
                <span className="text-blue-600 dark:text-blue-400 font-black text-lg md:text-xl tracking-tighter">04:31</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── قسم كتب الحديث ── */}
        <section>
          <div className={`flex items-center justify-between mb-6 md:mb-12 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <h2 className="text-xl md:text-5xl font-black text-slate-900 dark:text-slate-100">{isRtl ? 'كتب الحديث الشريف' : 'The Hadith Collections'}</h2>
            <Link href="/hadith" className="px-4 py-2 md:px-6 md:py-3 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 rounded-lg md:rounded-xl text-xs md:text-base font-bold">{t('viewAll')}</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
            {featuredHadiths.map((book) => {
              const displayName = isRtl ? (HADITH_BOOK_MAPPING[book.bookSlug] || book.bookName) : book.bookName;
              return (
                <Link key={book.id} href={`/hadith/${book.bookSlug}` as any} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 md:p-8 rounded-2xl md:rounded-[32px]">
                  <Quote className="w-5 h-5 md:w-6 md:h-6 text-amber-600 mb-2.5 md:mb-4" />
                  <h4 className="text-sm md:text-lg font-black text-slate-900 dark:text-slate-100 mb-1 md:mb-2">{displayName}</h4>
                  <p className="text-[11px] md:text-xs text-slate-400 font-bold">{book.hadiths_count} {isRtl ? 'حديث' : 'Hadiths'}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── قسم مشاهير القراء ── */}
        <section>
          <div className={`flex items-center justify-between mb-6 md:mb-12 ${isRtl ? 'flex-row-reverse' : ''}`}>
            <h2 className="text-xl md:text-5xl font-black text-slate-900 dark:text-slate-100">{t('masterReciters')}</h2>
            <Link href="/reciters" className="px-4 py-2 md:px-6 md:py-3 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-lg md:rounded-xl text-xs md:text-base font-bold">{t('viewAll')}</Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {featuredReciters.map((r) => (
              <Link key={r.id} href={`/reciters/${r.id}` as any} className="bg-white dark:bg-slate-900 p-4 md:p-6 rounded-2xl md:rounded-[32px] border border-slate-100 dark:border-slate-800 text-center">
                <div className="w-14 h-14 md:w-auto md:aspect-square mx-auto rounded-xl md:rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-3 md:mb-4 text-xl md:text-4xl font-black text-slate-300">{r.name.charAt(0)}</div>
                <h4 className="text-xs md:text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-1">{r.name}</h4>
              </Link>
            ))}
          </div>
        </section>

        {/* ── قسم البث المباشر للإذاعات ── */}
        <section className="rounded-3xl md:rounded-[50px] bg-slate-900 p-6 md:p-20 text-white">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 md:gap-12">
            <div className={`max-w-lg ${isRtl ? 'text-right' : 'text-left'}`}>
              <h2 className="text-2xl md:text-6xl font-black mb-3 md:mb-6">{t('liveRadio')}</h2>
              <p className="text-slate-400 text-xs md:text-lg mb-5 md:mb-8">{t('liveRadioDesc')}</p>
              <Link href="/radio" className="inline-flex items-center gap-2 md:gap-3 px-5 py-3 md:px-8 md:py-4 bg-purple-600 text-white rounded-xl md:rounded-2xl text-xs md:text-base font-bold">
                <RadioIcon className="w-4 h-4 md:w-5 md:h-5" />
                <span>{t('startRadio')}</span>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5 md:gap-4 w-full lg:w-auto">
              {featuredRadios.map((radio) => (
                <div key={radio.id} className="p-3.5 md:p-6 bg-white/5 border border-white/10 rounded-2xl md:rounded-[28px]">
                  <p className="text-xs md:text-sm font-bold truncate">{radio.name}</p>
                  <p className="text-[9px] md:text-[10px] text-slate-400 mt-1">{t('liveStream')}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations('Index');

  return createLocalizedMetadata({
    locale,
    pathname: '',
    title: localeTitle(locale, 'سامي للقرآن الكريم | SamiQuran', 'SamiQuran | سامي للقرآن الكريم'),
    description: t('description'),
    keywords: ['سامي للقرآن', 'SamiQuran', 'quran', 'mushaf', 'tafsir', 'hadith', 'reciters', 'radio', 'videos', 'sadaqah', 'khatma'],
  });
}


